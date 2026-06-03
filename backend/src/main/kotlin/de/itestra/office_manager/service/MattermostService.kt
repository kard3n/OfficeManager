package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.model.User
import org.slf4j.LoggerFactory
import org.springframework.core.ParameterizedTypeReference
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatusCode
import org.springframework.http.MediaType
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient
import java.util.concurrent.ConcurrentLinkedQueue


@Service
class MattermostService(
    configuration: OfficeManagerConfiguration,
    private val userService: UserService,
) {
    private val logger = LoggerFactory.getLogger(MattermostService::class.java)

    private val mattermostBaseUrl: String = configuration.mmbaseurl
    private val botToken: String = configuration.mmbottoken
    private val mmenabled: Boolean = configuration.mmenabled
    private var botId: String = null.toString()
    private val restClient: RestClient = RestClient.create()
    private val groupchannelId: String = configuration.mmgroupchannel


    /**
     * In-memory queue to store failed messages for retry.
     * Note: This is not persistent; data is lost on application restart.
     */
    private val retryQueue = ConcurrentLinkedQueue<MattermostRetryJob>()

    // DTOs
    data class MattermostUserDto(
        val id: String,
        val username: String,
        val auth_data: String? = null,
        val locale: String? = null,
    )

    data class MattermostChannelDto(val id: String)

    /**
     * Represents a message that failed to send and is queued for retry.
     *
     * @property user The recipient user (for DMs). Null if sending to a specific channel ID.
     * @property channelId The target channel ID. Null if sending a DM to a user.
     * @property message The content of the message.
     * @property retryCount Current number of retry attempts (starts at 0).
     */
    data class MattermostRetryJob(
        val user: User? = null,
        val channelId: String? = null,
        val message: String,
        var retryCount: Int = 0,
    )

    data class MattermostUser(
        val id: String,
        val language: String
    )


    data class CreatePostRequest(val channel_id: String, val message: String)

    /**
     * Resolves the Mattermost User ID based on the local User entity.
     * Uses the preferredUsername for search and matches against auth_data.
     *
     * @param user The local user entity.
     * @return The Mattermost UUID as String.
     * @throws IllegalStateException If the API is unreachable or returns errors.
     * @throws NoSuchElementException If the user cannot be found in Mattermost.
     */
    private fun getMattermostUserId(user: User): MattermostUser {
        val responseType = object : ParameterizedTypeReference<List<MattermostUserDto>>() {}
        val searchUsersUrl = "$mattermostBaseUrl/api/v4/users/search"

        val results: List<MattermostUserDto> = try {
            restClient.post()
                .uri(searchUsersUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.AUTHORIZATION, "Bearer $botToken")
                .body(mapOf("term" to user.preferredUsername))
                .retrieve()
                .onStatus(HttpStatusCode::isError) { _, resp ->
                    throw IllegalStateException("Mattermost API error: HTTP ${resp.statusCode} (url=$searchUsersUrl)")
                }
                .body(responseType)
                ?: emptyList()
        } catch (e: Exception) {
            throw IllegalStateException(
                "Mattermost UserId check is not reachable ($mattermostBaseUrl). Check server status.", e
            )
        }

        // Match local user.id against Mattermost auth_data
        val match = results.firstOrNull { (it.auth_data?.toLong() ?: 0) == user.id }
            ?: throw NoSuchElementException(
                "No Mattermost user found for term='${user.preferredUsername}' with auth_data='${user.id}'"
            )
        return MattermostUser(match.id, match.locale.orEmpty())
    }

    /**
     * Retrieves or creates a Direct Message channel between the Bot and the target User.
     */
    private fun getDirectChannel(userId: String): String {
        val body = listOf(botId, userId)
        val getDirectChannelUrl = "$mattermostBaseUrl/api/v4/channels/direct"

        return try {
            val channel = restClient.post()
                .uri(getDirectChannelUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.AUTHORIZATION, "Bearer $botToken")
                .body(body)
                .retrieve()
                .onStatus(HttpStatusCode::isError) { _, resp ->
                    throw IllegalStateException("Mattermost API error: HTTP ${resp.statusCode} (url=$getDirectChannelUrl)")
                }
                .body(MattermostChannelDto::class.java)
                ?: throw IllegalStateException("Empty response from Mattermost (url=$getDirectChannelUrl)")

            channel.id
        } catch (e: Exception) {
            throw IllegalStateException(
                "Mattermost DirectChannelId is not reachable (url=$getDirectChannelUrl).", e
            )
        }
    }

    /**
     * Sends a Direct Message to the given user.
     *
     * If the sending process fails (e.g., network error, server down), the message
     * is added to an internal queue and retried later by the Scheduler.
     *
     * @param user The recipient.
     * @param message The text content to send.
     * @return true if the message was sent immediately, false if it was queued for retry.
     */
    fun sendDirectMessage(user: User, message: String): Boolean {
        if (!mmenabled) {
            logger.info("Mattermost disabled. Message to ${user.preferredUsername} suppressed.")
            return true
        }

        return try {
            performSendMessage(user, message)
            true
        } catch (e: Exception) {
            logger.warn("Failed to send DM to user ${user.preferredUsername}. Adding to retry queue. Error: ${e.message}")
            retryQueue.add(MattermostRetryJob(user = user, message = message))
            false
        }
    }

    /**
     * Checks if MattermostID and MattermostLanguage is set and fill it if necessary
     *
     * @param user
     */

    fun checkMattermostUserInformation(user: User): User {
        // Resolve Mattermost ID if missing or explicitly "null" string
        if (user.mattermostId == null || user.mattermostId == "" || user.mattermostId == null.toString()) {
            val mattermostId = getMattermostUserId(user)
            user.mattermostId = mattermostId.id
            userService.setMattermostID(user, mattermostId.id)

        }


        if (user.mattermostLanguage.isNullOrBlank() || user.mattermostLanguage == null.toString()) {
            val mattermostLanguage = getMattermostUserId(user).language
            user.mattermostLanguage = mattermostLanguage
            userService.setMattermostLanguage(user, mattermostLanguage)

        }

        return user

    }

    /**
     * Internal method containing the actual REST logic to send the message.
     * Throws exceptions if anything goes wrong, triggering the retry mechanism in [sendDirectMessage].
     */
    private fun performSendMessage(user: User, message: String) {
        val filledUser = checkMattermostUserInformation(user)
        // Resolve Mattermost botId if missing or explicitly "null" string
        if (botId == null.toString() || botToken == "") {
            botId = getBotId(botToken)
        }

        val channelId = getDirectChannel(filledUser.mattermostId)
        performPostRequest(channelId, message)
    }

    /**
     * Internal method containing the actual REST logic to send a post.
     * Used by both Direct Messages and Channel Messages.
     */
    private fun performPostRequest(channelID: String, message: String) {
        val createPostUrl = "$mattermostBaseUrl/api/v4/posts"

        restClient.post()
            .uri(createPostUrl)
            .contentType(MediaType.APPLICATION_JSON)
            .header(HttpHeaders.AUTHORIZATION, "Bearer $botToken")
            .body(CreatePostRequest(channel_id = channelID, message = message))
            .retrieve()
            .onStatus(HttpStatusCode::isError) { _, resp ->
                throw IllegalStateException("Mattermost API error: HTTP ${resp.statusCode} (url=$createPostUrl)")
            }
            .toBodilessEntity()
    }

    /**
     * Sends a  Message to the given channel.
     *
     * If the sending process fails (e.g., network error, server down), the message
     * is added to an internal queue and retried later by the Scheduler.
     *
     * @param channelID The recipient.
     * @param message The text content to send.
     * @return true if the message was sent immediately, false if it was queued for retry.
     */
    fun sendChannelMessage(channelID: String = groupchannelId, message: String): Boolean {
        return try {
            performPostRequest(channelID, message)
            true
        } catch (e: Exception) {
            logger.warn("Failed to send Message to Channel with ID: $channelID Adding to retry queue. Error: ${e.message}")
            retryQueue.add(MattermostRetryJob(channelId = channelID, message = message))
            false
        }
    }


    /**
     * Internal method to get the botId
     */
    private fun getBotId(botToken: String): String {
        val searchUsersUrl = "$mattermostBaseUrl/api/v4/users/me"

        val result: MattermostUserDto? = try {
            restClient.get()
                .uri(searchUsersUrl)
                .header(HttpHeaders.AUTHORIZATION, "Bearer $botToken")
                .retrieve()
                .onStatus(HttpStatusCode::isError) { _, resp ->
                    throw IllegalStateException("Mattermost API error: HTTP ${resp.statusCode} (url=$searchUsersUrl)")
                }
                .body(MattermostUserDto::class.java)
        } catch (e: Exception) {
            throw IllegalStateException(
                "Mattermost UserId check is not reachable ($mattermostBaseUrl). Check server status.", e
            )
        }

        return result?.id ?: throw IllegalStateException("Mattermost response body was null")
    }

    /**
     * Iterates over all queued messages and attempts to resend them.
     * This is called every 5 minutes by the scheduler.
     */
    fun processPendingRetries() {
        if (retryQueue.isEmpty()) return
        logger.info("Processing retry queue. Pending messages: ${retryQueue.size}")
        val iterator = retryQueue.iterator()

        while (iterator.hasNext()) {
            val job = iterator.next()
            val recipientInfo = job.user?.preferredUsername ?: "Channel ${job.channelId}"

            try {
                logger.info("Retrying message for $recipientInfo (Attempt ${job.retryCount + 1}/3)")

                if (job.user != null) {
                    performSendMessage(job.user, job.message)
                } else if (job.channelId != null) {
                    performPostRequest(job.channelId, job.message)
                } else {
                    logger.warn("Invalid retry job found (neither user nor channelId). Removing.")
                }

                iterator.remove()
                logger.info("Retry successful.")

            } catch (e: Exception) {
                logger.warn("Retry failed: ${e.message}")
                job.retryCount++
                if (job.retryCount >= 3) {
                    logger.error("Max retries (3) reached for $recipientInfo. Dropping message.")
                    iterator.remove()
                }
            }
        }
    }
}