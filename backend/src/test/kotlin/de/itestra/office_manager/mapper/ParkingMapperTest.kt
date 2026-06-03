package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.parking.*
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ParkingMapperTest {
    lateinit var parkingMapper: ParkingMapper
    lateinit var user: User

    @BeforeTest
    fun setup() {
        parkingMapper = ParkingMapper()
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
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )
    }

    @Test
    fun toParkingSpotReservation() {
        val request = ParkingSpotReservationCreateRequestDto(
            date = LocalDate.of(2025, 1, 1)
        )

        val reservation = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = null
        )

        assertEquals(reservation, parkingMapper.toParkingSpotReservation(request, user))
    }

    @Test
    fun testToParkingSpotWaitingQueueEntry() {
        val request = ParkingSpotReservationCreateRequestDto(
            date = LocalDate.of(2025, 1, 1)
        )

        val entry = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = null
        )

        assertEquals(entry, parkingMapper.toParkingSpotWaitingQueueEntry(request, user))
    }

    @Test
    fun testToParkingSpotReservationResponseDtoReservation() {
        val reservation = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        val response = ParkingSpotReservationCreateResponseDto(
            userId = 1,
            date = LocalDate.of(2025, 1, 1),
            id = 5,
            isReservation = true
        )

        assertEquals(response, parkingMapper.toParkingSpotReservationResponseDto(reservation))
    }

    @Test
    fun testToParkingSpotReservationResponseDtoWaitingEntry() {
        val entry = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        val response = ParkingSpotReservationCreateResponseDto(
            userId = 1,
            date = LocalDate.of(2025, 1, 1),
            id = 5,
            isReservation = false
        )

        assertEquals(response, parkingMapper.toParkingSpotReservationResponseDto(entry))
    }

    @Test
    fun testToParkingSpotEntryDtoReservation() {
        val reservation = ParkingSpotReservation(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        val dto = ParkingSpotEntryDto(
            userId = 1,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        assertEquals(dto, parkingMapper.toParkingSpotEntryDto(reservation))
    }

    @Test
    fun testToParkingSpotEntryDtoWaitingEntry() {
        val entry = ParkingSpotWaitingQueueEntry(
            user = user,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        val dto = ParkingSpotEntryDto(
            userId = 1,
            date = LocalDate.of(2025, 1, 1),
            id = 5
        )

        assertEquals(dto, parkingMapper.toParkingSpotEntryDto(entry))
    }

    fun testToParkingSpotReservationGetResponseDto() {
        val reservations = listOf<ParkingSpotReservation>(
            ParkingSpotReservation(
                user = user,
                date = LocalDate.of(2025, 1, 1),
                id = 5
            )
        )
        val waitingQueue = listOf<ParkingSpotWaitingQueueEntry>(
            ParkingSpotWaitingQueueEntry(
                user = user,
                date = LocalDate.of(2025, 1, 1),
                id = 5
            )
        )

        val expected = ParkingSpotReservationGetResponseDto(
            reservations = listOf(
                ParkingSpotEntryDto(
                    userId = 1,
                    date = LocalDate.of(2025, 1, 1),
                    id = 5
                )
            ),
            waitingQueue = listOf(
                ParkingSpotEntryDto(
                    userId = 1,
                    date = LocalDate.of(2025, 1, 1),
                    id = 5
                )
            )
        )

        assertEquals(expected, parkingMapper.toParkingSpotReservationGetResponseDto(reservations, waitingQueue))
    }

    @Test
    fun testToParkingSpotAmountResponseDto() {
        assertEquals(ParkingSpotAmountResponseDto(4), parkingMapper.toParkingSpotAmountResponseDto(4))
    }
}