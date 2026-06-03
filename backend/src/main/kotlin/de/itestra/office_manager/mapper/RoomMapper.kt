package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.room.RoomCreateDto
import de.itestra.office_manager.dto.room.RoomReservationResponseDto
import de.itestra.office_manager.dto.room.RoomResponseDto
import de.itestra.office_manager.model.room.Room
import de.itestra.office_manager.model.room.RoomReservation
import org.springframework.stereotype.Component

@Component
class RoomMapper {
    fun toRoom(roomCreateDto: RoomCreateDto): Room {
        return Room(
            name = roomCreateDto.name,
            location = roomCreateDto.location,
            capacity = roomCreateDto.capacity,
            type = roomCreateDto.type,
            id = null
        )
    }

    fun toRoomResponseDto(room: Room): RoomResponseDto {
        return RoomResponseDto(
            id = room.id!!,
            name = room.name,
            location = room.location,
            capacity = room.capacity,
            type = room.type,
        )
    }

    fun toRoomReservationResponseDto(reservation: RoomReservation): RoomReservationResponseDto {
        return RoomReservationResponseDto(
            id = reservation.id!!,
            userId = reservation.user.id,
            roomId = reservation.room.id!!,
            date = reservation.date,
            isWholeDay = reservation.isWholeDay,
            startTime = reservation.startTime,
            endTime = reservation.endTime,
            bookingReason = reservation.bookingReason,
        )
    }
}