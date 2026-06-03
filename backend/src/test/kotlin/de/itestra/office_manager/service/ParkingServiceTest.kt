package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.parking.ParkingSpotReservationRepository
import de.itestra.office_manager.db.parking.ParkingSpotWaitingQueueRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import io.mockk.verifyOrder
import java.time.LocalDate
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ParkingServiceTest {
    lateinit var reservationRepository: ParkingSpotReservationRepository
    lateinit var waitingQueueRepository: ParkingSpotWaitingQueueRepository
    lateinit var parkingService: ParkingService
    lateinit var configuration: OfficeManagerConfiguration
    lateinit var user: User
    lateinit var parkingSpotReservationNoId: ParkingSpotReservation
    lateinit var parkingSpotReservationWithId: ParkingSpotReservation
    lateinit var waitingQueueEntryNoId: ParkingSpotWaitingQueueEntry
    lateinit var waitingQueueEntryWithId: ParkingSpotWaitingQueueEntry
    lateinit var mattermostService: MattermostService
    lateinit var translationService: TranslationService

    @BeforeTest
    fun setup() {
        reservationRepository = mockk<ParkingSpotReservationRepository>()
        waitingQueueRepository = mockk<ParkingSpotWaitingQueueRepository>()
        mattermostService = mockk<MattermostService>(relaxed = true)
        translationService = mockk(relaxed = true)
        configuration = mockk()
        parkingService = ParkingService(
            parkingSpotReservationRepository = reservationRepository,
            parkingSpotWaitingQueueRepository = waitingQueueRepository,
            configuration = configuration,
            mattermostService = mattermostService,
            translationService = translationService
        )

        user = User(
            1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            roles = mutableSetOf(Role.ROLE_USER),
            mattermostLanguage = "de",
        )

        parkingSpotReservationNoId = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = null
        )

        parkingSpotReservationWithId = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 3
        )

        waitingQueueEntryNoId = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = null
        )

        waitingQueueEntryWithId = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 3
        )

    }

    @Test
    fun testCreateReservationSpaceAvailable() {
        every { reservationRepository.countByDate(LocalDate.of(2025, 1, 1)) } returns 4
        every { reservationRepository.save(parkingSpotReservationNoId) } returns parkingSpotReservationWithId
        every { configuration.numParkingSpaces } returns 5

        assertEquals(
            Result.success(parkingSpotReservationWithId),
            parkingService.createReservation(parkingSpotReservationNoId)
        )

        verifyOrder {
            reservationRepository.countByDate(LocalDate.of(2025, 1, 1))
            reservationRepository.save(parkingSpotReservationNoId)
        }
    }

    @Test
    fun testCreateReservationSpaceNotAvailable() {
        every { reservationRepository.countByDate(LocalDate.of(2025, 1, 1)) } returns 5
        every { configuration.numParkingSpaces } returns 5

        assertEquals(
            true,
            parkingService.createReservation(parkingSpotReservationNoId).isFailure
        )

        verify {
            reservationRepository.countByDate(LocalDate.of(2025, 1, 1))
        }
    }

    @Test
    fun testCreateWaitingListEntry() {
        every { waitingQueueRepository.save(waitingQueueEntryNoId) } returns waitingQueueEntryWithId

        assertEquals(waitingQueueEntryWithId, parkingService.createWaitingListEntry(waitingQueueEntryNoId))

        verify { waitingQueueRepository.save(waitingQueueEntryNoId) }
    }

    @Test
    fun testGetReservationsForDate() {
        every {
            reservationRepository.findByDate(
                LocalDate.of(
                    2025,
                    1,
                    1
                )
            )
        } returns listOf(parkingSpotReservationWithId, parkingSpotReservationNoId)

        assertEquals(
            listOf(parkingSpotReservationWithId, parkingSpotReservationNoId),
            parkingService.getReservationsForDate(LocalDate.of(2025, 1, 1))
        )

        verify { reservationRepository.findByDate(LocalDate.of(2025, 1, 1)) }
    }

    @Test
    fun testGetWaitingQueueForDate() {
        every { waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1)) } returns listOf(
            waitingQueueEntryWithId,
            waitingQueueEntryNoId
        )

        assertEquals(
            listOf(waitingQueueEntryWithId, waitingQueueEntryNoId),
            parkingService.getWaitingQueueForDate(LocalDate.of(2025, 1, 1))
        )

        verify { waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1)) }
    }

    @Test
    fun testDeleteReservationExistsNoQueue() {
        every { reservationRepository.findById(3) } returns Optional.of(parkingSpotReservationWithId)
        every { waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1)) } returns listOf()
        every { reservationRepository.deleteById(3) } returns Unit

        assertEquals(Result.success(parkingSpotReservationWithId), parkingService.deleteReservation(3))

        verifyOrder {
            reservationRepository.findById(3)
            waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1))
            reservationRepository.deleteById(3)
        }
    }

    @Test
    fun testDeleteReservationExistsWithQueue() {
        val waitingQueueEntry: ParkingSpotWaitingQueueEntry = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 7
        )

        val resultingReservation: ParkingSpotReservation = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 8
        )

        every { reservationRepository.findById(3) } returns Optional.of(parkingSpotReservationWithId)
        every { waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1)) } returns listOf(waitingQueueEntry)
        every {
            reservationRepository.save(
                ParkingSpotReservation(
                    user = user,
                    date = LocalDate.of(2025, 1, 1),
                    null
                )
            )
        } returns resultingReservation
        every { waitingQueueRepository.delete(waitingQueueEntry) } returns Unit
        every { reservationRepository.deleteById(3) } returns Unit
        every { configuration.frontendUrl } returns "http://localhost:8080"

        assertEquals(Result.success(parkingSpotReservationWithId), parkingService.deleteReservation(3))

        verifyOrder {
            reservationRepository.findById(3)
            waitingQueueRepository.findByDate(LocalDate.of(2025, 1, 1))
            reservationRepository.save(ParkingSpotReservation(user = user, date = LocalDate.of(2025, 1, 1), null))
            waitingQueueRepository.delete(waitingQueueEntry)
            reservationRepository.deleteById(3)
        }
    }

    @Test
    fun testDeleteReservationNotExists() {

        every { reservationRepository.findById(3) } returns Optional.empty()

        assertEquals(true, parkingService.deleteReservation(3).isFailure)

        verifyOrder {
            reservationRepository.findById(3)
        }
    }

    @Test
    fun testDeleteWaitingWaitingEntryExists() {
        every { waitingQueueRepository.findById(3) } returns Optional.of(waitingQueueEntryWithId)
        every { waitingQueueRepository.deleteById(3) } returns Unit

        assertEquals(Result.success(waitingQueueEntryWithId), parkingService.deleteWaitingQueueEntry(3))

        verifyOrder {
            waitingQueueRepository.findById(3)
            waitingQueueRepository.deleteById(3)
        }
    }

    @Test
    fun testDeleteWaitingWaitingEntryNotExists() {
        every { waitingQueueRepository.findById(3) } returns Optional.empty()

        assertEquals(true, parkingService.deleteWaitingQueueEntry(3).isFailure)

        verifyOrder {
            waitingQueueRepository.findById(3)
        }
    }

    @Test
    fun testGetNumParkingSpaces() {
        every { configuration.numParkingSpaces } returns 5

        assertEquals(parkingService.getNumParkingSpaces(), 5)

        verify { configuration.numParkingSpaces }
    }

    @Test
    fun testGetActive() {
        every { reservationRepository.findByUserIdAndDateGreaterThanEqual(user.id, LocalDate.now()) } returns listOf(
            parkingSpotReservationWithId
        )
        every { waitingQueueRepository.findByUserIdAndDateGreaterThanEqual(user.id, LocalDate.now()) } returns listOf(
            waitingQueueEntryWithId
        )

        assertEquals(parkingService.getActiveReservations(user), listOf(parkingSpotReservationWithId))
        assertEquals(parkingService.getActiveWaitingQueue(user), listOf(waitingQueueEntryWithId))

        verifyOrder {
            reservationRepository.findByUserIdAndDateGreaterThanEqual(user.id, LocalDate.now())
            waitingQueueRepository.findByUserIdAndDateGreaterThanEqual(user.id, LocalDate.now())
        }
    }
}