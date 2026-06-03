package de.itestra.office_manager.db.games

import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface RoundTSRepository : JpaRepository<RoundTSGameEntity, Long> {
    fun findByGameOwner_Id(id: Long): List<RoundTSGameEntity>
    fun findAllByPlayersContaining(user: User): List<RoundTSGameEntity>

    fun countByPlayersContaining(user: User): Int

    @Query("SELECT DISTINCT p FROM RoundTSGameEntity g JOIN g.players p")
    fun findDistinctPlayers(): List<User>
}
