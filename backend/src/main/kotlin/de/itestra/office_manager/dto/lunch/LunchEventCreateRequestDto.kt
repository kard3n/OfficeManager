package de.itestra.office_manager.dto.lunch

import jakarta.validation.constraints.Future
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.NotNull
import java.time.Instant
import java.time.LocalDate

data class LunchEventCreateRequestDto(
    @NotNull(message = "Event date is required")
    @Future(message = "Event date must be in the future")
    val date: LocalDate,

    @NotNull(message = "Voting deadline is required")
    @Future(message = "Voting deadline must be in the future")
    val votingDeadline: Instant,
    
    @NotNull(message = "Order deadline is required")
    @Future(message = "Order deadline must be in the future")
    val orderDeadline: Instant,

    val notice: String? = null, // Optional notice for hints during voting/ordering

    @NotEmpty(message = "At least one restaurant candidate is required")
    val restaurantIds: List<Long>
)