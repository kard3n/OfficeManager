package de.itestra.office_manager.dto.games.roundst

data class PLayerStatsDto(
    val user: Long,
    val totalGames: Int,
    val wins: Int,
    val winRate: Double,
    val winRateScore: Double,
    val totalGoals: Int,
    val totalGoalsConceded: Int,
)
