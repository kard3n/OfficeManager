package de.itestra.office_manager.dto.room

import java.time.LocalDate
import java.time.LocalTime

data class RoomReservationResponseDto(
    val id: Long,
    val userId: Long,
    val roomId: Long,
    val date: LocalDate,
    val isWholeDay: Boolean,
    val startTime: LocalTime?,
    val endTime: LocalTime?,
    val bookingReason: String?,
)
