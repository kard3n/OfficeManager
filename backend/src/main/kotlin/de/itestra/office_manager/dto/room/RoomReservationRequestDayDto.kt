package de.itestra.office_manager.dto.room

import jakarta.validation.constraints.Future
import java.time.LocalDate
import java.time.LocalTime

data class RoomReservationRequestDayDto(
    val roomId: Long,
    val date: LocalDate,
    val isWholeDay: Boolean,
    val startTime: LocalTime?,
    @Future
    val endTime: LocalTime?,
    val bookingReason: String?,
)
