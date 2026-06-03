package de.itestra.office_manager.dto.plant

import jakarta.validation.constraints.Future
import jakarta.validation.constraints.FutureOrPresent
import java.time.LocalDate

/**
 * Response DTO substitute info requests
 */
data class PlantCaretakerSubstituteInfoDto(
    val substitutes: List<PlantCaretakerSubstituteResponseDto>,
    val requests: List<PlantCaretakerSubstituteResponseDto>,
)