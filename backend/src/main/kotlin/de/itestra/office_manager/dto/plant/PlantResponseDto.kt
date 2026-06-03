package de.itestra.office_manager.dto.plant

import java.time.LocalDate

data class PlantResponseDto(
    val id: Long,
    val primaryCaretakerId: Long,
    val name: String, // Name of the plant
    val location: String, // Location of the plant
    val lastWatered: LocalDate, // Day at which the plant was last watered
    val wateringIntervalDays: Int, // Interval in days for watering the plant
    val lastFertilized: LocalDate,
    val fertilizationIntervalDays: Int,
)
