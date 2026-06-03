package de.itestra.office_manager.dto.parking

import java.time.LocalDate

data class ParkingSpotReservationCreateResponseDto (
    val userId: Long,
    val date: LocalDate,
    val id: Long,
    // True if a reservation was created, false if a waiting queue entry was created
    val isReservation: Boolean
)