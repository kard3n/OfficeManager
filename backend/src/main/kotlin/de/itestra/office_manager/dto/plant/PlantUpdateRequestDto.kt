package de.itestra.office_manager.dto.plant

import io.swagger.v3.oas.annotations.media.Schema
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.PastOrPresent
import jakarta.validation.constraints.Pattern
import org.hibernate.validator.constraints.Length
import java.time.LocalDate

data class PlantUpdateRequestDto(
    @NotNull
    val plantID: Long,

    val primaryCaretakerId: Long,
    @NotBlank(message = "Name is required")
    @Length(min=3, max = 255, message = "Name must be between 3 and 255 characters long")
    @Pattern(regexp = "^[a-zA-Z0-9_\\-\\s]*$", message = "Name must only contain letters, numbers, whitespaces, underscores.")
    @Schema(description = "The name of the plant.", example = "My Plant")
    val name: String, // Name of the plant
    @NotBlank(message = "Location is required")
    @Length(min=3, max = 255, message = "Location must be between 3 and 255 characters long")
    @Pattern(regexp = "^[a-zA-Z0-9_\\-\\s]*$", message = "Location must only contain letters, numbers, whitespaces, underscores.")
    @Schema(description = "The location of the plant.", example = "Break Room, Fifth Floor")
    val location: String, // Location of the plant
    @PastOrPresent(message = "Plant cannot have been watered in the future.")
    var lastWatered: LocalDate, // Day at which the plant was last watered
    @PastOrPresent(message = "Plant cannot have been fertilized in the future.")
    var lastFertilized: LocalDate, // Day at which the plant was last fertilized
    @Min(value = 1, message = "Watering interval must be at least 1 day.")
    @Max(128, message = "Watering interval must be at most 128 days.")
    val wateringIntervalDays: Int, // Interval in days for watering the plant
    @Min(value = 1, message = "Fertilization interval must be at least 1 day.")
    @Max(128, message = "Fertilization interval must be at most 128 days.")
    val fertilizationIntervalDays: Int, // Interval in days for fertilizing the plant
)
