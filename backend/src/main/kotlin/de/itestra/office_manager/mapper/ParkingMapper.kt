package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.parking.ParkingSpotAmountResponseDto
import de.itestra.office_manager.dto.parking.ParkingSpotEntryDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationCreateRequestDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationCreateResponseDto
import de.itestra.office_manager.dto.parking.ParkingSpotReservationGetResponseDto
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import org.springframework.stereotype.Component

@Component
class ParkingMapper {
    fun toParkingSpotReservation(reservation: ParkingSpotReservationCreateRequestDto, user: User): ParkingSpotReservation {
        return ParkingSpotReservation(
            user = user,
            date = reservation.date,
            id = null,
        )
    }

    fun toParkingSpotWaitingQueueEntry(reservation: ParkingSpotReservationCreateRequestDto, user: User): ParkingSpotWaitingQueueEntry {
        return ParkingSpotWaitingQueueEntry(
            user = user,
            date = reservation.date,
            id = null,
        )
    }

    fun toParkingSpotReservationResponseDto(reservation: ParkingSpotReservation): ParkingSpotReservationCreateResponseDto {
        return ParkingSpotReservationCreateResponseDto(
            userId = reservation.user.id, date = reservation.date, id = reservation.id!!, isReservation = true
        )
    }

    fun toParkingSpotReservationResponseDto(reservation: ParkingSpotWaitingQueueEntry): ParkingSpotReservationCreateResponseDto {
        return ParkingSpotReservationCreateResponseDto(
            userId = reservation.user.id, date = reservation.date, id = reservation.id!!, isReservation = false
        )
    }

    fun toParkingSpotEntryDto(reservation: ParkingSpotReservation): ParkingSpotEntryDto {
        return ParkingSpotEntryDto(
            userId = reservation.user.id, date = reservation.date, id = reservation.id!!
        )
    }

    fun toParkingSpotEntryDto(reservation: ParkingSpotWaitingQueueEntry): ParkingSpotEntryDto {
        return ParkingSpotEntryDto(
            userId = reservation.user.id, date = reservation.date, id = reservation.id!!
        )
    }

    fun toParkingSpotReservationGetResponseDto(
        reservations: List<ParkingSpotReservation>,
        waitingQueue: List<ParkingSpotWaitingQueueEntry>
    ): ParkingSpotReservationGetResponseDto {
        return ParkingSpotReservationGetResponseDto(
            reservations = reservations.map { it -> toParkingSpotEntryDto(it) },
            waitingQueue = waitingQueue.map { it -> toParkingSpotEntryDto(it) }
        )
    }

    fun toParkingSpotAmountResponseDto(amount: Int): ParkingSpotAmountResponseDto {
        return ParkingSpotAmountResponseDto(amount)
    }
}