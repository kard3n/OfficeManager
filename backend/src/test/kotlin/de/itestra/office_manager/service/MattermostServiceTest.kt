package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import io.mockk.*
import org.junit.jupiter.api.Assertions.assertTrue
import java.util.concurrent.ConcurrentLinkedQueue
import kotlin.test.BeforeTest
import kotlin.test.Test


class MattermostServiceTest {

    private lateinit var configuration: OfficeManagerConfiguration
    private lateinit var userService: UserService
    private lateinit var mattermostService: MattermostService
    private lateinit var coffeeMachineService: CoffeeMachineService
    private lateinit var parkingService: ParkingService
    private lateinit var plantService: PlantService
    private lateinit var roomService: RoomService
    private lateinit var translationService: TranslationService

    @BeforeTest
    fun setup() {
        configuration = mockk(relaxed = true)
        userService = mockk(relaxed = true)
        coffeeMachineService = mockk(relaxed = true)
        parkingService = mockk(relaxed = true)
        plantService = mockk(relaxed = true)
        roomService = mockk(relaxed = true)
        translationService = mockk(relaxed = true)


        val realService = MattermostService(
            configuration, userService
        )
        mattermostService = spyk(realService)
    }

    @Test
    fun `Retry Logic - stops after 3 failed attempts`() {
        val queueField = MattermostService::class.java.getDeclaredField("retryQueue")
        queueField.isAccessible = true
        @Suppress("UNCHECKED_CAST")
        val queue = queueField.get(mattermostService) as ConcurrentLinkedQueue<MattermostService.MattermostRetryJob>

        val job = MattermostService.MattermostRetryJob(
            channelId = "channel_1",
            message = "Test Message",
            retryCount = 2
        )
        queue.add(job)

        every {
            mattermostService["performPostRequest"](any<String>(), any<String>())
        } throws RuntimeException("Still Network Error")

        mattermostService.processPendingRetries()

        assertTrue(queue.isEmpty(), "Job sollte nach dem 3. Fehlversuch gelöscht werden")
    }

//    @Test
//    fun `User Update Logic - saves ID to database if missing`() {
//        val user = User(1, "test", "Test", "pic", "prof", "exp", "iat", false, "", "", roles = mutableSetOf(
//            Role.ROLE_USER)
//        )
//
//        every { mattermostService.getMattermostUserId(user) } returns MattermostService.MattermostUser("NEW_MM_ID", "en")
//
//        mattermostService.checkMattermostUserInformation(user)
//
//        verify { userService.setMattermostID(user, "NEW_MM_ID") }
//        verify { userService.setMattermostLanguage(user, "en") }
//    }
}