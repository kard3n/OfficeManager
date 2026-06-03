package de.itestra.office_manager.dto.games.roundst

data class TopPlayersResponseDto(
    val bestScorer: PlayerStatDto?,
    val bestConcededGoals: PlayerStatDto?,
    val mostGamesPlayed: PlayerStatDto?,
    val bestWinRate: PlayerWinRateStatDto?,
)

data class PlayerWinRateStatDto(
    val userId: Long,
    val wins: Int,
    val winRate: Double,
    val winRateScore: Double
)

data class PlayerStatDto(
    val userId: Long,
    val value: Int
)