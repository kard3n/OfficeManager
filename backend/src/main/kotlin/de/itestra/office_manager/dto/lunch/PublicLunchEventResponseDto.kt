package de.itestra.office_manager.dto.lunch

import de.itestra.office_manager.model.lunch.LunchEventStatus
import java.time.Instant
import java.time.LocalDate

/**
 * Response DTO for public information (for external guests) about a lunch event.
 */
data class PublicLunchEventResponseDto(
    val id: Long,
    val date: LocalDate,
    val orderDeadline: Instant,
    val status: LunchEventStatus,
    val winningRestaurant: RestaurantResponseDto,
    val currentOrders: Int
)