package de.itestra.office_manager.dto.lunch

data class RestaurantCandidateDto(
    val id: Long,
    val restaurant: RestaurantResponseDto,
    val voteCount: Int
)