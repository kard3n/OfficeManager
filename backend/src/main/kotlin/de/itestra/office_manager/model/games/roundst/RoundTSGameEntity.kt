package de.itestra.office_manager.model.games.roundst

import de.itestra.office_manager.model.User
import jakarta.persistence.*

@Entity
@Table(name = "round_ts_game")
class RoundTSGameEntity(

    @Id
    @Column(name = "game_id")
    val gameId: Long,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "game_owner_id", nullable = false)
    val gameOwner: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "winner_keeper_id", nullable = false)
    val winnerKeeper: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "winner_player_id", nullable = false)
    val winnerPlayer: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "looser_keeper_id", nullable = false)
    val looserKeeper: User,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "looser_player_id", nullable = false)
    val looserPlayer: User,

    @ManyToMany
    @JoinTable(
        name = "round_ts_game_players",
        joinColumns = [JoinColumn(name = "game_id")],
        inverseJoinColumns = [JoinColumn(name = "user_id")]
    )
    @OrderColumn(name = "pos")
    val players: MutableList<User> = mutableListOf(),

    @Column(name = "blue_score", nullable = false)
    val blueScore: Int,

    @Column(name = "red_score", nullable = false)
    val redScore: Int,

    @Column(name = "red_win", nullable = false)
    val redWin: Boolean,
)

