package de.itestra.office_manager.dto.plant

import jakarta.validation.constraints.Future
import jakarta.validation.constraints.FutureOrPresent
import java.time.LocalDate

/**
 * Response DTO for creating a substitute caretaker request
 */
data class PlantCaretakerSubstituteResponseDto(
    val id: Long,
    val plantId: Long,
    val substituteId: Long,
    @FutureOrPresent
    val startDate: LocalDate,
    @Future
    val endDate: LocalDate,
)