package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.parking.ParkingSpotEntryDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationCreateRequestDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationCreateResponseDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationGetResponseDto
import de.itestra.office_manager.mapper.ParkingMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import de.itestra.office_manager.service.ParkingService
import de.itestra.office_manager.service.UserService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verifyOrder
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ParkingControllerTest {
    lateinit var parkingService: ParkingService
    lateinit var userService: UserService
    lateinit var parkingMapper: ParkingMapper

    lateinit var parkingController: ParkingController

    lateinit var user: User

    @BeforeTest
    fun setup() {
        parkingService = mockk()
        userService = mockk()
        parkingMapper = mockk()

        user = User(
            1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "mattermostId",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        parkingController = ParkingController(parkingService, userService, parkingMapper)

        every { userService.getCurrentUserNotNullable() } returns user
    }

    @Test
    fun testCreateReservationSuccess() {
        val date = LocalDate.of(2025, 12, 12)
        val reservation = ParkingSpotReservation(
            user = user,
            date,
            id = 6
        )
        val request = ParkingSpotReservationCreateRequestDto(
            date
        )

        every { parkingService.createReservation(reservation) } returns Result.success(reservation)
        every {
            parkingMapper.toParkingSpotReservation(
                reservation = request,
                user
            )
        } returns reservation

        every { parkingMapper.toParkingSpotReservationResponseDto(reservation) } returns ParkingSpotReservationCreateResponseDto(
            userId = user.id,
            date,
            id = 6,
            isReservation = true
        )

        assertEquals(
            parkingController.createReservation(
                ParkingSpotReservationCreateRequestDto(
                    date
                )
            ), ParkingSpotReservationCreateResponseDto(
                userId = user.id,
                date,
                id = 6,
                isReservation = true
            )
        )

        verifyOrder {
            parkingService.createReservation(reservation)
            parkingMapper.toParkingSpotReservationResponseDto(reservation)
        }
    }

    @Test
    fun testGetActivePersonalReservation() {
        val date = LocalDate.of(2025, 12, 12)
        val reservation = ParkingSpotReservation(
            user = user,
            date,
            id = 6
        )
        val waitingQueueEntry = ParkingSpotWaitingQueueEntry(user, date, 7)

        val response = ParkingSpotReservationGetResponseDto(
            reservations = listOf(ParkingSpotEntryDto(
                userId = waitingQueueEntry.user.id,
                date = date,
                id = reservation.id!!
            )),
            waitingQueue = listOf(ParkingSpotEntryDto(
                userId = waitingQueueEntry.user.id,
                date,
                id = waitingQueueEntry.id!!
            ))
        )

        every { userService.getCurrentUserNotNullable() } returns user
        every { parkingService.getActiveReservations(user) } returns listOf(reservation)
        every { parkingService.getActiveWaitingQueue(user) } returns listOf(waitingQueueEntry)
        every { parkingMapper.toParkingSpotReservationGetResponseDto(
            reservations = listOf(reservation),
            waitingQueue = listOf(waitingQueueEntry)
        ) } returns response


        assertEquals(
            parkingController.getActivePersonalReservations(), response
        )

        verifyOrder {
            userService.getCurrentUserNotNullable()
            parkingService.getActiveReservations(user)
            parkingService.getActiveWaitingQueue(user)
            parkingMapper.toParkingSpotReservationGetResponseDto(any(), any())
        }
    }
}