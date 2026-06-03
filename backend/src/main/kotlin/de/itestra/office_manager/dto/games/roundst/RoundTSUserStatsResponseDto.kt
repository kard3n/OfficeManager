package de.itestra.office_manager.dto.games.roundst


data class RoundTSUserStatsResponseDto(
    val userId: Long,
    val wins: Int,
    val losses: Int,
    val totalGames: Int,
    val goalsScored: Int,
    val goalsConceded: Int,
    val savesMade: Int,
    val gamesWithGoals: Int,
)

