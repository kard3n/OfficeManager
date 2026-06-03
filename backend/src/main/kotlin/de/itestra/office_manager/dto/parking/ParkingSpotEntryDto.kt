package de.itestra.office_manager.dto.parking

import java.time.LocalDate

/**
 * Contains a reservation or waiting queue entry
 */
data class ParkingSpotEntryDto (
    val userId: Long,
    val date: LocalDate,
    val id: Long,
)