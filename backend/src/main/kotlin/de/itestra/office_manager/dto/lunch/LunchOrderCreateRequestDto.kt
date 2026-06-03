package de.itestra.office_manager.dto.lunch

import jakarta.validation.constraints.NotBlank


/**
 * Request DTO to insert a new lunch order.
 */
data class LunchOrderCreateRequestDto(
    @NotBlank(message = "Order item is required")
    val orderItem: String
)