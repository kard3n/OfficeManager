package de.itestra.office_manager.dto.lunch

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern

/**
 * DTO for creating a new restaurant.
 */
data class RestaurantCreateRequestDto(
    @NotBlank(message = "Restaurant name is required")
    val name: String,

    @NotBlank(message = "Restaurant category is required")
    val category: String,
    
    @field:Pattern(regexp = "^(https?://).+", message = "Menu Url must be a fully qualified URL")
    val menuUrl: String?, // Optional URL to the restaurant's menu

    @NotBlank(message = "Restaurant icon is required")
    val icon: String
)