package de.itestra.office_manager.dto.games.roundst

data class RoundTSNewGameResponseDto(
    val gameId: Long,
    val redKeeperId: Long,
    val blueKeeperId: Long,
    val redPlayerId: Long,
    val bluePlayerId: Long,
    val players: List<Long>,
    val deadPlayers: List<Long>,
    val redScore : Int,
    val blueScore : Int,
)
