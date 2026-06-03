package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.games.roundst.PLayerStatsDto
import de.itestra.office_manager.dto.games.roundst.RoundTSNewGameResponseDto
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.Goals
import de.itestra.office_manager.model.games.roundst.RoundTSGoalsEntity
import de.itestra.office_manager.model.games.roundst.RoundTSGame
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import de.itestra.office_manager.service.PLayerStats
import jakarta.persistence.EntityManager
import org.springframework.stereotype.Component

@Component
class RoundTSMapper(private val em: EntityManager) {
    fun toRoundTSNewGameResponseDto(game: RoundTSGame): RoundTSNewGameResponseDto {
        return RoundTSNewGameResponseDto(
            gameId = game.gameId,
            redKeeperId = game.redKeeperId,
            blueKeeperId = game.blueKeeperId,
            redPlayerId = game.redPlayerId,
            bluePlayerId = game.bluePlayerId,
            players = game.players,
            deadPlayers = game.eliminatedPlayers,
            blueScore = game.blueScore,
            redScore = game.redScore,
        )
    }

    private fun userRef(id: Long): User =
        em.getReference(User::class.java, id)

    fun toGameEntity(m: RoundTSGame): RoundTSGameEntity {
        val players = (m.players + m.eliminatedPlayers + listOf(
            m.redKeeperId,
            m.redPlayerId,
            m.blueKeeperId,
            m.bluePlayerId
        )).map { userRef(it) }.toMutableList()

        if (m.blueScore<m.redScore){
           return RoundTSGameEntity(
                gameId = m.gameId,
                gameOwner = userRef(m.gameOwner),
                winnerKeeper = userRef(m.redKeeperId),
                winnerPlayer = userRef(m.redPlayerId),
                looserKeeper = userRef(m.blueKeeperId),
                looserPlayer = userRef(m.bluePlayerId),
                players = players,
                blueScore = m.blueScore,
                redScore = m.redScore,
                redWin = true
            )
        } else {
            return RoundTSGameEntity(
                gameId = m.gameId,
                gameOwner = userRef(m.gameOwner),
                winnerKeeper = userRef(m.blueKeeperId),
                winnerPlayer = userRef(m.bluePlayerId),
                looserKeeper = userRef(m.redKeeperId),
                looserPlayer = userRef(m.redPlayerId),
                players = players,
                blueScore = m.blueScore,
                redScore = m.redScore,
                redWin = false
            )
        }
    }


    fun toGoalsEntity(m: Goals): RoundTSGoalsEntity =
        RoundTSGoalsEntity(
            id = null,
            gameId = gameRef(m.gameId),
            goalPlayerId = userRef(m.goalPlayerId),
            goalKeeperId = userRef(m.goalKeeperId),
            keeperId = userRef(m.keeperId),
            playerId = userRef(m.playerId),
        )

    private fun gameRef(id:Long): RoundTSGameEntity =
        em.getReference(RoundTSGameEntity::class.java, id)

    fun toGoals(dto: RoundTSGoalsEntity): Goals =
        Goals(
            gameId = dto.gameId.gameId,
            goalPlayerId = dto.goalPlayerId.id,
            goalKeeperId = dto.goalKeeperId.id,
            keeperId = dto.keeperId.id,
            playerId = dto.playerId.id
        )

    fun toPlayerDto(dto: PLayerStats): PLayerStatsDto =
        PLayerStatsDto(
            user = dto.user,
            totalGames = dto.totalGames,
            wins = dto.wins,
            winRate = dto.winRate,
            winRateScore = dto.winRateScore,
            totalGoals = dto.totalGoals,
            totalGoalsConceded = dto.totalGoalsConceded,
        )
}
