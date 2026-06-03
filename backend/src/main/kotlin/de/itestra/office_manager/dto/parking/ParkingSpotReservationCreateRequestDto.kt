package de.itestra.office_manager.dto.parking

import jakarta.validation.constraints.FutureOrPresent
import java.time.LocalDate

data class ParkingSpotReservationCreateRequestDto(
    @FutureOrPresent
    val date: LocalDate,
)