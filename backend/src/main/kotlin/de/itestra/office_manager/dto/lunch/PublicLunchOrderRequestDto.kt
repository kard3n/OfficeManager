package de.itestra.office_manager.dto.lunch

import jakarta.validation.constraints.NotBlank

/**
 * Request DTO to create a new lunch order from an external guest.
 */
data class PublicLunchOrderRequestDto(
    @NotBlank(message = "Guest name is required")
    val guestName: String,
    
    @NotBlank(message = "Order item is required")
    val orderItem: String
)