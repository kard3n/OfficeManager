package de.itestra.office_manager.model.games.roundst

data class RoundTSGame(
    val gameId: Long,
    val gameOwner: Long,
    var redKeeperId: Long,
    var blueKeeperId: Long,
    var redPlayerId: Long,
    var bluePlayerId: Long,
    var players: List<Long>,
    var eliminatedPlayers: List<Long>,
    var blueScore: Int,
    var redScore: Int,
    var scores: List<Goals>
)

data class Goals(
    val gameId: Long,
    val goalPlayerId: Long,
    val goalKeeperId: Long,
    val keeperId: Long,
    val playerId: Long,
)