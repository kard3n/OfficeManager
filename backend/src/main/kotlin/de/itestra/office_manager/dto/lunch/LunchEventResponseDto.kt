package de.itestra.office_manager.dto.lunch

import de.itestra.office_manager.model.lunch.LunchEventStatus
import java.time.Instant
import java.time.LocalDate

data class LunchEventResponseDto(
    val id: Long,
    val date: LocalDate,
    val votingDeadline: Instant,
    val orderDeadline: Instant,
    val status: LunchEventStatus,
    val winningRestaurant: RestaurantResponseDto?,
    val guestToken: String,
    val notice: String?,
    val creatorId: Long,
    val candidates: List<RestaurantCandidateDto>,
    val orders: List<LunchOrderResponseDto> = emptyList()
)