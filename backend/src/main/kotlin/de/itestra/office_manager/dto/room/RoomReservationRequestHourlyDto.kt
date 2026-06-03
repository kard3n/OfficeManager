package de.itestra.office_manager.dto.room

import jakarta.validation.constraints.Future
import java.time.LocalDate
import java.time.LocalTime

data class RoomReservationRequestHourlyDto(
    val roomId: Long,
    @Future
    val date: LocalDate,
    val startTime: LocalTime,
    val endTime: LocalTime,
    val bookingReason: String?,
)
