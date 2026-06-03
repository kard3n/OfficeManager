package de.itestra.office_manager.service

import de.itestra.office_manager.db.room.RoomRepository
import de.itestra.office_manager.db.room.RoomReservationRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.room.Room
import de.itestra.office_manager.model.room.RoomReservation
import de.itestra.office_manager.model.room.RoomType
import io.mockk.every
import io.mockk.mockk
import io.mockk.verifyOrder
import java.time.LocalDate
import java.time.LocalTime
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RoomServiceTest {
    lateinit var roomService: RoomService
    lateinit var roomRepository: RoomRepository
    lateinit var roomReservationRepository: RoomReservationRepository
    lateinit var room: Room
    lateinit var user: User


    @BeforeTest
    fun setUp() {
        roomRepository = mockk()
        roomReservationRepository = mockk()
        roomService = RoomService(roomRepository, roomReservationRepository)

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

        room = Room(
            id = 3,
            name = "ExampleRoom",
            location = "Office",
            capacity = 12,
            type = RoomType.SINGLE_OFFICE
        )

    }


    @Test
    fun testCreateReservationDaySuccess() {
        val reservationNoId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = true,
            startTime = null,
            endTime = null,
            bookingReason = "Room good. Me like room. Me need room."
        )
        val reservationId = RoomReservation(
            id = 2,
            user,
            room,
            date = reservationNoId.date,
            isWholeDay = true,
            startTime = null,
            endTime = null,
            bookingReason = reservationNoId.bookingReason,
        )

        every { roomRepository.findRoomById(2) } returns room
        every { roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2) } returns listOf()
        every { roomReservationRepository.save(reservationNoId) } returns reservationId

        val result = roomService.createReservationDay(user, 2, reservationNoId.date, reservationNoId.bookingReason)

        assertTrue(result.isSuccess)
        assertEquals(reservationId, result.getOrThrow())

        verifyOrder {
            roomRepository.findRoomById(2)
            roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2)
            roomReservationRepository.save(reservationNoId)
        }
    }

    @Test
    fun testCreateReservationDayAlreadyBooked() {
        val reservation = RoomReservation(
            id = 2,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = true,
            startTime = null,
            endTime = null,
            bookingReason = "Room good. Me like room. Me need room."
        )


        every { roomRepository.findRoomById(2) } returns room
        every { roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2) } returns listOf(reservation)

        val result = roomService.createReservationDay(user, 2, reservation.date, reservation.bookingReason)

        assertTrue(result.isFailure)

        verifyOrder {
            roomRepository.findRoomById(2)
            roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2)

        }
    }

    @Test
    fun testCreateReservationHourlySuccess() {
        val reservationNoId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )
        val reservationId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )

        every { roomRepository.findRoomById(2) } returns room
        every { roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2) } returns listOf(
            RoomReservation(
                id = null,
                user,
                room = room,
                date = reservationNoId.date,
                isWholeDay = false,
                startTime = LocalTime.of(12, 1),
                endTime = LocalTime.of(12, 31),
                bookingReason = ""
            ))
        every { roomReservationRepository.save(reservationNoId) } returns reservationId

        val result = roomService.createReservationHourly(user, 2, reservationNoId.date, reservationNoId.startTime!!, reservationNoId.endTime!!, reservationNoId.bookingReason)

        assertTrue(result.isSuccess)
        assertEquals(reservationId, result.getOrThrow())

        verifyOrder {
            roomRepository.findRoomById(2)
            roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2)
            roomReservationRepository.save(reservationNoId)
        }
    }

    @Test
    fun testCreateReservationHourlyOverlapDay() {
        val reservationNoId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )
        val reservationId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )

        every { roomRepository.findRoomById(2) } returns room
        every { roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2) } returns listOf(
            RoomReservation(
                id = null,
                user,
                room = room,
                date = reservationNoId.date,
                isWholeDay = true,
                startTime = null,
                endTime = null,
                bookingReason = ""
            ))
        every { roomReservationRepository.save(reservationNoId) } returns reservationId

        val result = roomService.createReservationHourly(user, 2, reservationNoId.date, reservationNoId.startTime!!, reservationNoId.endTime!!, reservationNoId.bookingReason)

        assertTrue(result.isFailure)

        verifyOrder {
            roomRepository.findRoomById(2)
            roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2)
        }
    }

    @Test
    fun testCreateReservationHourlyOverlapHour() {
        val reservationNoId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )
        val reservationId = RoomReservation(
            id = null,
            user,
            room,
            date = LocalDate.of(2026, 1, 1),
            isWholeDay = false,
            startTime = LocalTime.of(11, 0),
            endTime = LocalTime.of(12, 0),
            bookingReason = "Room good. Me like room. Me need room."
        )

        every { roomRepository.findRoomById(2) } returns room
        every { roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2) } returns listOf(
            RoomReservation(
                id = null,
                user,
                room = room,
                date = reservationNoId.date,
                isWholeDay = false,
                startTime = LocalTime.of(11, 30),
                endTime = LocalTime.of(12, 0),
                bookingReason = ""
            ))
        every { roomReservationRepository.save(reservationNoId) } returns reservationId

        val result = roomService.createReservationHourly(user, 2, reservationNoId.date, reservationNoId.startTime!!, reservationNoId.endTime!!, reservationNoId.bookingReason)

        assertTrue(result.isFailure)

        verifyOrder {
            roomRepository.findRoomById(2)
            roomReservationRepository.findByDateAndRoomId(LocalDate.of(2026, 1, 1), 2)
        }
    }
}
