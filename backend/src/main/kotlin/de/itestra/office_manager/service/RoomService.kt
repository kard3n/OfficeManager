package de.itestra.office_manager.service

import de.itestra.office_manager.db.room.RoomRepository
import de.itestra.office_manager.db.room.RoomReservationRepository
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.room.Room
import de.itestra.office_manager.model.room.RoomReservation
import de.itestra.office_manager.model.room.RoomType
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.LocalDate
import java.time.LocalTime

@Service
class RoomService(
    val roomRepository: RoomRepository,
    private val roomReservationRepository: RoomReservationRepository
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    fun create(room: Room): Room {
        return roomRepository.save(room)
    }

    fun find(id: Long): Room? {
        return roomRepository.findRoomById(id)
    }

    fun findAll(): List<Room> {
        return roomRepository.findAll()
    }

    fun delete(room: Room) {
        roomRepository.delete(room)
    }

    fun exists(id: Long): Boolean {
        return roomRepository.existsById(id)
    }

    /**
     * Creates a reservation for a day. Checks availability
     */
    fun createReservationDay(
        user: User,
        roomID: Long,
        date: LocalDate,
        bookingReason: String?
    ): Result<RoomReservation> {
        val room: Room? = roomRepository.findRoomById(roomID)
        if (room == null) {
            logger.warn("Could not create daily reservation: room $roomID not found")
            return Result.failure(Exception("Room not found."))
        }

        val allowedRoomTypes = setOf(RoomType.OFFICE, RoomType.CONFERENCE, RoomType.SINGLE_OFFICE)
        if (room.type !in allowedRoomTypes) {
            logger.info("Failed to create daily reservation: the type of the requested room ${room.id} does not allow for daily reservations.")
            return Result.failure(Exception("Daily reservations not allowed for this type"))
        }

        // Check that no reservation was made before for that day
        if (roomReservationRepository.findByDateAndRoomId(date, roomID).isNotEmpty()) {
            logger.info("Failed to create daily reservation: rooms $roomID has already been reserved for date $date.")
            return Result.failure(RuntimeException("The room already has reservations for the selected date."))
        }

        val reservation: RoomReservation = RoomReservation(
            id = null,
            user,
            room,
            date,
            isWholeDay = true,
            startTime = null,
            endTime = null,
            bookingReason
        )

        logger.debug("Daily reservation with id ${reservation.id} created successfully for day ${reservation.id} and user ${reservation.user.id}.")
        return Result.success(roomReservationRepository.save(reservation))
    }

    /**
     * Creates a reservation in a time range. Checks availability
     */
    fun createReservationHourly(
        user: User,
        roomID: Long,
        date: LocalDate,
        startTime: LocalTime,
        endTime: LocalTime,
        bookingReason: String?
    ): Result<RoomReservation> {
        val room: Room? = roomRepository.findRoomById(roomID)
        if (room == null) {
            logger.warn("Could not create hourly reservation: room $roomID not found")
            return Result.failure(Exception("Room not found."))
        }

        val allowedRoomTypes = setOf(RoomType.CONFERENCE, RoomType.SINGLE_OFFICE)
        if (room.type !in allowedRoomTypes) {
            logger.info("Failed to create hourly reservation: the type of the requested room ${room.id} does not allow for hourly reservations.")
            return Result.failure(Exception("Hourly reservations not allowed for this type"))
        }

        if (endTime.isBefore(startTime)) {
            logger.info("Failed to create hourly reservation: start time cannot be before end time")
            return Result.failure(RuntimeException("The end time must be after the start time."))
        }

        val reservations = roomReservationRepository.findByDateAndRoomId(date, roomID)

        // Check that the new one doesn't overlap with an existing one
        for (reservation in reservations) {
            if (reservation.isWholeDay) {
                logger.info("Failed to create hourly reservation: room $roomID has already been reserved for this time slot.")
                return Result.failure(RuntimeException("Your reservation conflicts with an existing one."))
            }
            if (reservation.startTime == null || reservation.endTime == null) continue

            if (startTime.isBefore(reservation.endTime) && reservation.startTime!!.isBefore(endTime)) {
                logger.info("Failed to create hourly reservation: room $roomID has already been reserved for this time slot.")

                return Result.failure(
                    RuntimeException("Your reservation conflicts with an existing one.")
                )
            }
        }

        val newReservation: RoomReservation = RoomReservation(
            id = null,
            user,
            room,
            date,
            isWholeDay = false,
            startTime,
            endTime,
            bookingReason
        )

        val result = Result.success(roomReservationRepository.save(newReservation))
        logger.debug("Hourly reservation with id ${newReservation.id} created successfully for user ${newReservation.user.id} on day ${newReservation.id} between ${newReservation.startTime} and ${newReservation.endTime} and ${newReservation.endTime}")
        return result
    }

    fun deleteReservationById(user: User, id: Long): Result<RoomReservation> {
        val reservation =
            roomReservationRepository.findRoomReservationById(id) ?: return Result.failure(Exception("Room not found."))
        if (reservation.user.id != user.id) return Result.failure(Exception("You don't own the reservation."))

        roomReservationRepository.delete(reservation)
        logger.info("Reservation with id ${reservation.id} deleted successfully for user ${user.id}")
        return Result.success(reservation)
    }

    fun getReservationsInRange(startDate: LocalDate, endDate: LocalDate): List<RoomReservation> {
        return roomReservationRepository.findByDateBetween(startDate, endDate)
    }

    fun getReservationsInRangeByUser(startDate: LocalDate, endDate: LocalDate, user: User): List<RoomReservation> {
        return roomReservationRepository.findByDateBetweenAndUser_Id(startDate, endDate, user.id)
    }
}