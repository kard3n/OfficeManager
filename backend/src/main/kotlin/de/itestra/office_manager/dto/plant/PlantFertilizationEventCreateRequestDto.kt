package de.itestra.office_manager.dto.plant

import io.swagger.v3.oas.annotations.media.Schema

data class PlantFertilizationEventCreateRequestDto(
    @Schema(description = "The ID of the plant to fertilize.")
    val plantId: Long
)
