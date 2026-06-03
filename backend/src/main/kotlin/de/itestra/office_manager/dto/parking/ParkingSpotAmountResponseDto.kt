package de.itestra.office_manager.dto.parking

import java.time.LocalDate

/**
 * Contains a reservation or waiting queue entry
 */
data class ParkingSpotAmountResponseDto (
    val numberOfParkingSpaces: Int,
)