package de.itestra.office_manager.dto.plant

import io.swagger.v3.oas.annotations.media.Schema

data class PlantWateringEventCreateRequestDto(
    @Schema(description = "The ID of the plant to water.")
    val plantId: Long
)
