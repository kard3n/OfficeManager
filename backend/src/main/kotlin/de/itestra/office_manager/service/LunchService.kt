package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.lunch.*
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.slf4j.LoggerFactory
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

@Service
class LunchService(
    private val restaurantRepository: RestaurantRepository,
    private val lunchEventRepository: LunchEventRepository,
    private val restaurantCandidateRepository: RestaurantCandidateRepository,
    private val voteRepository: VoteRepository,
    private val lunchOrderRepository: LunchOrderRepository,
    private val mattermostService: MattermostService,
    private val translationService: TranslationService,
    private val officeManagerConfiguration: OfficeManagerConfiguration
) {

    private val logger = LoggerFactory.getLogger(this::class.java)
    //--Restaurant Management--       
    fun getAllRestaurants(): List<Restaurant> {
        return restaurantRepository.findAll()
    }
    
    fun getRestaurantById(id: Long): Restaurant {
        return restaurantRepository.findById(id).orElseThrow { IllegalArgumentException("Restaurant not found with id: $id") }
    }
    
    @Transactional
    fun createRestaurant(restaurant: Restaurant): Restaurant {
        return restaurantRepository.save(restaurant)
    }
    
    @Transactional
    fun updateRestaurant(id: Long, restaurant: Restaurant): Restaurant {
        val existing = getRestaurantById(id)
        existing.name = restaurant.name
        existing.category = restaurant.category
        existing.menuUrl = restaurant.menuUrl
        existing.icon = restaurant.icon
        return restaurantRepository.save(existing)
    }
    
    @Transactional
    fun deleteRestaurant(id: Long): Restaurant {
        val restaurant = getRestaurantById(id)

        ensureRestaurantNotInActiveEvent(restaurant)
        cleanupNonActiveRestaurantReferences(restaurant)

        restaurantRepository.delete(restaurant)
        return restaurant
    }

    private fun ensureRestaurantNotInActiveEvent(restaurant: Restaurant) {
        val activeCandidates = restaurantCandidateRepository.findByRestaurant(restaurant)
            .filter { it.event.status == LunchEventStatus.VOTING || it.event.status == LunchEventStatus.ORDERING }

        if (activeCandidates.isNotEmpty()) {
            throw IllegalStateException("Restaurant can not be deleted while it is a candidate in an active event.")
        }

        val activeWinningEvents = lunchEventRepository.findByWinningRestaurantAndStatusIn(
            restaurant,
            listOf(LunchEventStatus.VOTING, LunchEventStatus.ORDERING)
        )

        if (activeWinningEvents.isNotEmpty()) {
            throw IllegalStateException("Restaurant can not be deleted while it is relevant in an active event.")
        }
    }

    private fun cleanupNonActiveRestaurantReferences(restaurant: Restaurant) {
        val candidateReferences = restaurantCandidateRepository.findByRestaurant(restaurant)
            .filter { it.event.status != LunchEventStatus.VOTING && it.event.status != LunchEventStatus.ORDERING }

        candidateReferences.forEach { candidate ->
            voteRepository.deleteAll(voteRepository.findByCandidate(candidate))
        }
        restaurantCandidateRepository.deleteAll(candidateReferences)

        lunchEventRepository.findByWinningRestaurant(restaurant)
            .filter { it.status != LunchEventStatus.VOTING && it.status != LunchEventStatus.ORDERING }
            .forEach { event ->
                event.winningRestaurant = null
                lunchEventRepository.save(event)
            }
    }

    //--Lunch Event Management--
    fun getAllActiveEvents(): List<LunchEvent> {
        return lunchEventRepository.findAll().filter { it.status != LunchEventStatus.ARCHIVED }
    }
    
    fun getEventById(id: Long): LunchEvent {
        return lunchEventRepository.findById(id).orElseThrow { IllegalArgumentException("Lunch event not found with id: $id") }
    }
    
    fun getEventByGuestToken(token: String): LunchEvent {
        return lunchEventRepository.findByGuestToken(token)?: throw IllegalArgumentException("Invalid guest token.")
    }
    
    @Transactional
    fun createEvent(event: LunchEvent, restaurantIds: List<Long>): LunchEvent {
        if (event.orderDeadline.isBefore(event.votingDeadline)) {
            throw IllegalArgumentException("Order deadline must be after voting deadline.")
        }
        
        val savedEvent = lunchEventRepository.save(event)
        
        // Create restaurant candidates
        restaurantIds.forEach { restaurantId ->
            val restaurant = getRestaurantById(restaurantId)
            restaurantCandidateRepository.save(
                RestaurantCandidate(
                    id = null,
                    event = savedEvent,
                    restaurant = restaurant
                )
            )
        }
        
        logger.info("Created new lunch event with id: ${savedEvent.id}")
        try {
            mattermostService.sendChannelMessage(
                message = translationService.translate(
                    "mattermost.lunch.created", "en", officeManagerConfiguration.frontendUrl,
                    savedEvent.date.format(
                        DateTimeFormatter.ofPattern("EEEE',' dd. MMMM yyyy", Locale.ENGLISH)
                    ).toString(), savedEvent.votingDeadline.atZone(ZoneId.of("Europe/Berlin")).format(
                        DateTimeFormatter.ofPattern("EEEE, dd. MMMM yyyy HH:mm", Locale.ENGLISH)
                    ).toString()
                )
            )
        } catch (e: Exception) {
            logger.error("Failed to send Mattermost message:", e)
        }
        return savedEvent
    }
    
    @Transactional
    fun manuallyChangeStatus(id: Long, newStatus: LunchEventStatus, user: User): LunchEvent {
        val event = getEventById(id)
        val oldStatus = event.status
        event.status = newStatus
        
        val savedEvent = lunchEventRepository.save(event)
        logger.info("Event $id status changed from $oldStatus to $newStatus by user ${user.preferredUsername}")
        
        return savedEvent
    }
    
    @Transactional
    fun setWinningRestaurant(id: Long, restaurantId: Long): LunchEvent {
        val event = getEventById(id)
        val restaurant = getRestaurantById(restaurantId)
        event.winningRestaurant = restaurant

        try {
            mattermostService.sendChannelMessage(
                message = translationService.translate(
                    "mattermost.lunch.ordering",
                    "en",
                    restaurant.name,
                    officeManagerConfiguration.frontendUrl,
                    event.date.format(
                        DateTimeFormatter.ofPattern("EEEE',' dd. MMMM yyyy", Locale.ENGLISH)
                    ).toString(), event.orderDeadline.atZone(ZoneId.of("Europe/Berlin")).format(
                        DateTimeFormatter.ofPattern("EEEE, dd. MMMM yyyy HH:mm", Locale.ENGLISH)
                    ).toString()
                )
            )
        } catch (e: Exception) {
            logger.error("Failed mattermost message", e)
        }

        return lunchEventRepository.save(event)
    }

    @Transactional
    fun updateNotice(id: Long, notice: String?): LunchEvent {
        val event = getEventById(id)
        event.notice = notice
        return lunchEventRepository.save(event)
    }

    fun getUserVoteForEvent(eventId: Long, user: User): Vote? {
        val event = getEventById(eventId)
        return voteRepository.findByEventAndUser(event, user)
    }

    private fun getSortedCandidatesByEvent(event: LunchEvent): List<RestaurantCandidate> {
        return restaurantCandidateRepository.findByEvent(event)
            .sortedBy { it.id!! }
    }

    @Transactional
    fun archiveOldEvents() {
        val yesterday = LocalDate.now().minusDays(1)
        val eventsToArchive = lunchEventRepository.findByStatusNotAndDateBefore(
            LunchEventStatus.ARCHIVED,
            yesterday
        )
        
        eventsToArchive.forEach { event ->
            event.status = LunchEventStatus.ARCHIVED
            lunchEventRepository.save(event)
        }
        
        logger.info("Archived ${eventsToArchive.size} old lunch events.")
    }
    
    //--Voting Management--
    
    @Transactional
    fun vote(eventId: Long, candidateId: Long, user: User): Vote {
        val event = getEventById(eventId)
        
        if (event.status != LunchEventStatus.VOTING) {
            throw IllegalStateException("Voting is not open for this event.")
        }
        
        if (Instant.now().isAfter(event.votingDeadline)) {
            throw IllegalStateException("Voting deadline has passed.")
        }
        
        val candidate = restaurantCandidateRepository.findById(candidateId)
        .orElseThrow { IllegalArgumentException("Restaurant candidate not found.") }
        
        if (candidate.event.id != event.id) {
            throw IllegalArgumentException("Candidate does not belong to this event.")
        }
        
        // Remove existing vote if any
        val existingVote = voteRepository.findByEventAndUser(event, user)
        if (existingVote != null) {
            voteRepository.delete(existingVote)
        }
        
        val vote = Vote(
            id = null,
            event = event,
            candidate = candidate,
            user = user
        )
        
        return voteRepository.save(vote)
    }
    
    fun getCandidatesByEvent(eventId: Long): List<RestaurantCandidate> {
        val event = getEventById(eventId)
        return getSortedCandidatesByEvent(event)
    }
    
    fun getVoteCounts(eventId: Long): Map<Long, Int> {
        val event = getEventById(eventId)
        val candidates = getSortedCandidatesByEvent(event)

        return candidates.associate { candidate ->
            candidate.id!! to voteRepository.findByCandidate(candidate).size
        }
    }
    
    //--Lunch Orders--
    
    @Transactional
    fun createOrder(eventId: Long, orderItem: String, user: User): LunchOrder {
        val event = getEventById(eventId)
        
        if (event.status != LunchEventStatus.ORDERING) {
            throw IllegalStateException("Ordering is not open for this event.")
        }
        
        if (Instant.now().isAfter(event.orderDeadline)) {
            throw IllegalStateException("Order deadline has passed.")
        }
        
        // Delete existing order if any
        lunchOrderRepository.deleteByEventAndUser(event, user)
        
        val order = LunchOrder(
            id = null,
            event = event,
            user = user,
            guestName = null,
            orderItem = orderItem
        )
        
        return lunchOrderRepository.save(order)
    }
    
    fun getOrdersByEvent(eventId: Long): List<LunchOrder> {
        val event = getEventById(eventId)
        return lunchOrderRepository.findByEvent(event)
    }

    fun getArchivedLunchEvents(): List<LunchEvent> {
        return lunchEventRepository.findByStatus(LunchEventStatus.ARCHIVED)
            .sortedByDescending { it.date }
    }

    @Transactional
    fun deleteUserOrder(eventId: Long, user: User) {
        val event = getEventById(eventId)
        lunchOrderRepository.deleteByEventAndUser(event, user)
    }
    
    @Transactional
    fun deleteOrderById(id: Long): LunchOrder {
        val order = lunchOrderRepository.findById(id).orElseThrow { IllegalArgumentException("Order not found") }
        lunchOrderRepository.delete(order)
        return order
    }
    
    //--Scheduler Tasks--

    @Transactional
    fun transitionVotingToOrdering() {
        val now = Instant.now()
        val votingEvents = lunchEventRepository.findByStatusAndVotingDeadlineLessThan(
            LunchEventStatus.VOTING,
            now
        )
        
        votingEvents.forEach { event ->
            // Sort candidates by id.
            // When vote counts are equal, the candidate with the lowest id is chosen.
            val candidates = getSortedCandidatesByEvent(event)
            val votes = candidates.associateWith {
                voteRepository.findByCandidate(it).size
            }
            
            val winner = votes.maxByOrNull { it.value }?.key
            
            if (winner != null) {
                event.winningRestaurant = winner.restaurant
                event.status = LunchEventStatus.ORDERING
                lunchEventRepository.save(event)
                
                logger.info("Event ${event.id} transitioned to ORDERING. Winner: ${winner.restaurant.name}")

                try {
                    mattermostService.sendChannelMessage(
                        message = translationService.translate(
                            "mattermost.lunch.ordering",
                            "en",
                            winner.restaurant.name,
                            officeManagerConfiguration.frontendUrl,
                            winner.event.date.format(
                                DateTimeFormatter.ofPattern("EEEE',' dd. MMMM yyyy", Locale.ENGLISH)
                            ).toString(), winner.event.orderDeadline.atZone(ZoneId.of("Europe/Berlin")).format(
                                DateTimeFormatter.ofPattern("EEEE, dd. MMMM yyyy HH:mm", Locale.ENGLISH)
                            ).toString()
                        )
                    )
                } catch (e: Exception) {
                    logger.error("Failed mattermost message", e)
                }
            }
        }
    }
    
    @Transactional
    fun transitionOrderingToClosed() {
        val now = Instant.now()
        val orderingEvents = lunchEventRepository.findByStatusAndOrderDeadlineLessThan(
            LunchEventStatus.ORDERING,
            now
        )
        
        orderingEvents.forEach { event ->
            event.status = LunchEventStatus.CLOSED
            lunchEventRepository.save(event)
            
            val orders = lunchOrderRepository.findByEvent(event)
            logger.info("Event ${event.id} transitioned to CLOSED. Total orders: ${orders.size}")
            
        }
    }
}