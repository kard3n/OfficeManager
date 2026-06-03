package de.itestra.office_manager.model.games.roundst

import de.itestra.office_manager.model.User
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.SequenceGenerator
import jakarta.persistence.Table

@Entity
@Table(name = "rounds_game_goals")
data class RoundTSGoalsEntity(

    @Id @SequenceGenerator(name = "goal_gen", sequenceName = "goals_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "goal_gen")
    val id: Long?,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "gameId", nullable = false)
    val gameId: RoundTSGameEntity,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name= "goal_player_id")
    val goalPlayerId: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name= "goal_keeper_id")
    val goalKeeperId: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name= "keeper_id")
    val keeperId: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name= "player_id")
    val playerId: User,
)