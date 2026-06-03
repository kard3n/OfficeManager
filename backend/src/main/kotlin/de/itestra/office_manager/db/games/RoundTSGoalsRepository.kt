package de.itestra.office_manager.db.games

import de.itestra.office_manager.model.games.roundst.RoundTSGoalsEntity
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param

interface RoundTSGoalsRepository : JpaRepository<RoundTSGoalsEntity, Long> {

    @Query("SELECT g FROM RoundTSGoalsEntity g WHERE g.goalPlayerId.id = :playerId OR g.goalKeeperId.id = :playerId OR g.keeperId.id = :playerId OR g.playerId.id = :playerId")
    fun findAllByPlayerId(@Param("playerId") playerId: Long): List<RoundTSGoalsEntity>

    fun findAllByGameId(gameId: RoundTSGameEntity): List<RoundTSGoalsEntity>

    @Query("SELECT COUNT(DISTINCT g.gameId) FROM RoundTSGoalsEntity g WHERE g.playerId.id = :userId OR g.keeperId.id = :userId")
    fun countDistinctGamesByPlayerOrKeeper(@Param("userId") userId: Long): Int
}