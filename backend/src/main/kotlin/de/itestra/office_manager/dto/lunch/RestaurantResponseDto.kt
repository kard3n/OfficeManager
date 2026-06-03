package de.itestra.office_manager.dto.lunch

data class RestaurantResponseDto(
    val id: Long,
    val name: String,
    val category: String,
    val menuUrl: String?,
    val icon: String
)