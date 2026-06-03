package de.itestra.office_manager.dto.games.roundst

data class RoundTSNewGameRequestDto(
    val players: List<Long>,
    val redKeeperId: Long? = null,
    val blueKeeperId: Long? = null,
    val redPlayerId: Long? = null,
    val bluePlayerId: Long? = null,
)
