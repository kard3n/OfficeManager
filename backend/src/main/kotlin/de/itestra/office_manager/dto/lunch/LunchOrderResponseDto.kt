package de.itestra.office_manager.dto.lunch

import java.time.Instant

/**
 * Response DTO for a lunch order.
 */
data class LunchOrderResponseDto(
    val id: Long,
    val userId: Long?, //Only userID for internal orders, null for external guest orders
    val guestName: String?, //Only guestName for external guest orders
    val orderItem: String,
    val createdAt: Instant
)