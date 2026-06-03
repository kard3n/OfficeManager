package de.itestra.office_manager.dto.plant

import java.time.LocalDate

data class PlantFertilizationEventResponseDto(
    val id: Long,
    val plantId: Long,
    val lastFertilized: LocalDate,
    val userId: Long
)
