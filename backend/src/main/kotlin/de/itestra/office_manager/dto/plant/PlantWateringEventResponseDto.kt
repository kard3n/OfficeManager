package de.itestra.office_manager.dto.plant

import java.time.LocalDate

data class PlantWateringEventResponseDto(
    val id: Long,
    val plantId: Long,
    val lastWatered: LocalDate,
    val userId: Long
)
