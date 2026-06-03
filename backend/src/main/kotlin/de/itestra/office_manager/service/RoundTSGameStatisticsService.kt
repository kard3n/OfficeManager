package de.itestra.office_manager.service

import de.itestra.office_manager.db.games.RoundTSGoalsRepository
import de.itestra.office_manager.db.games.RoundTSRepository
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import org.springframework.stereotype.Service
import kotlin.math.log10

@Service
class RoundTSGameStatisticsService(
    private val gameRepository: RoundTSRepository,
    private val goalsRepository: RoundTSGoalsRepository,
) {
    /**
     * Returns win/loss statistics for a specific user
     */
    fun getUserWinLossStats(user: User): WinLossStats {
        val games = gameRepository.findAllByPlayersContaining(user)
        val wins = games.count { game ->
            game.winnerPlayer == user || game.winnerKeeper == user
        }
        return WinLossStats(
            user = user,
            wins = wins,
            losses = games.size - wins,
            totalGames = games.size,
            winRate = (wins.toDouble()/games.size.toDouble()),
            winRateScore = calculateWinRateScore(wins, games.size.toDouble())
        )
    }

    private fun calculateWinRateScore(
        wins: Int,
        totalGames: Double
    ): Double = ((wins / totalGames) * log10(totalGames)) * 100

    /**
     * Returns total number of games played by a user
     */
    fun getUserGameCount(user: User): Int = gameRepository.countByPlayersContaining(user)

    /**
     * Returns best player for each statistic including weighted win rate
     * Minimum 5 games required for win rate consideration
     */
    fun getBestPlayersWithStats(): BestPlayersWithStats {
        val allPlayers = gameRepository.findDistinctPlayers()
        val allGoals = goalsRepository.findAll()
        val allGames = gameRepository.findAll()

        val playerStats = allPlayers.associateWith { player ->
            val playerGames = allGames.filter {
                it.players.any { p -> p.id == player.id }
            }
            val wins = playerGames.count {
                it.winnerPlayer.id == player.id || it.winnerKeeper.id == player.id
            }
            val winRate = if (playerGames.isNotEmpty()) wins.toDouble() / playerGames.size else 0.0

            PlayerStatistics(
                goalsScored = allGoals.count { it.goalPlayerId.id == player.id },
                goalsConceded = allGoals.count { it.keeperId.id == player.id },
                gamesPlayed = playerGames.size,
                wins = wins,
                winRate = winRate,
                winRateScore = calculateWinRateScore(wins, playerGames.size.toDouble())
            )
        }

        return BestPlayersWithStats(
            bestScorer = playerStats.maxByOrNull { it.value.goalsScored }
                ?.let { (user, stats) -> PlayerStat(user, stats.goalsScored) },

            bestConcededGoal = playerStats.maxByOrNull { it.value.goalsConceded }
                ?.let { (user, stats) -> PlayerStat(user, stats.goalsConceded) },

            bestGamesPlayed = playerStats.maxByOrNull { it.value.gamesPlayed }
                ?.let { (user, stats) -> PlayerStat(user, stats.gamesPlayed) },

            bestWinRate = playerStats
                .filter { it.value.gamesPlayed >= 5 }
                .maxWithOrNull(
                    compareBy(
                        { it.value.winRateScore },
                        { it.value.winRate },
                        { it.value.gamesPlayed }
                    )
                )?.let { (user, stats) ->
                    PlayerWinRateStat(
                        user = user,
                        wins = stats.wins,
                        winRate = stats.winRate,
                        winRateScore = stats.winRateScore
                    )
                }
        )
    }

    /**
     * Returns stats for all Users witch played a game
     */
    fun getAllStatsforAllUser(): MutableList<PLayerStats> {
        val allPlayers = gameRepository.findDistinctPlayers()
        val allStats  = mutableListOf<PLayerStats>()

        allPlayers.forEach { player ->
            val stat = getUserGoalDetails(player)
            val winRate = getUserWinLossStats(player)
            val stats = PLayerStats(
                user = player.id,
                totalGames = winRate.totalGames,
                wins = winRate.wins,
                winRate = winRate.winRate,
                winRateScore = winRate.winRateScore,
                totalGoals = stat.goalsScored,
                totalGoalsConceded = stat.goalsConceded
            )
            allStats.add(stats)
        }

        return allStats
    }

    /**
     * Returns most frequent partners for a user
     */
    fun getMostFrequentPartners(user: User, limit: Int = 5): List<PartnerStats> {
        val games = gameRepository.findAllByPlayersContaining(user)
        val partnerCounts = mutableMapOf<User, Int>()

        games.forEach { game ->
            game.players.filter { it != user }.forEach { partner ->
                partnerCounts[partner] = (partnerCounts[partner] ?: 0) + 1
            }
        }

        return partnerCounts.entries
            .sortedByDescending { it.value }
            .take(limit)
            .map { PartnerStats(it.key, it.value) }
    }

    /**
     * Returns detailed goal statistics for a user
     */
    fun getUserGoalDetails(user: User): UserGoalDetails {
        val userGoals = goalsRepository.findAllByPlayerId(user.id)
        val goalsScored = userGoals.count { it.goalPlayerId == user }
        val goalsConceded = userGoals.count { it.keeperId == user }
        val savesMade = userGoals.count { it.keeperId != user && it.goalKeeperId == user }

        val goalScenarios = userGoals.groupBy { it.gameId }
            .mapValues { (_, goals) ->
                GoalScenario(
                    goalsScored = goalsScored,
                    goalsConceded = goalsConceded,
                    savesMade = savesMade,
                )
            }

        return UserGoalDetails(
            user = user,
            goalsScored = goalsScored,
            goalsConceded = goalsConceded,
            savesMade = savesMade,
            gamesWithGoals = userGoals.map { it.gameId }.distinct().size,
            totalGames = goalsRepository.countDistinctGamesByPlayerOrKeeper(user.id),
            goalScenarios = goalScenarios
        )
    }

    /**
     * Returns goal statistics for a specific game
     */
    fun getGameGoalStats(gameId: Long): GameGoalStats {
        val game = gameRepository.findById(gameId).orElseThrow {
            IllegalArgumentException("Game not found with id: $gameId")
        }

        val gameGoals = goalsRepository.findAllByGameId(game)
        val topScorers = gameGoals.groupBy { it.playerId }
            .mapValues { it.value.size }
            .entries
            .sortedByDescending { it.value }
            .take(3)

        return GameGoalStats(
            gameId = gameId,
            redTeamGoals = game.redScore,
            blueTeamGoals = game.blueScore,
            topScorers = topScorers.map { PlayerGoalCount(it.key, it.value) },
            totalGoals = gameGoals.size
        )
    }
}

// Data classes
data class WinLossStats(
    val user: User,
    val wins: Int,
    val losses: Int,
    val totalGames: Int,
    val winRate: Double,
    val winRateScore: Double,
)

data class BestPlayersWithStats(
    val bestScorer: PlayerStat?,
    val bestConcededGoal: PlayerStat?,
    val bestGamesPlayed: PlayerStat?,
    val bestWinRate: PlayerWinRateStat?
)

data class PlayerStat(
    val user: User,
    val value: Int
)

data class PlayerStatistics(
    val goalsScored: Int,
    val goalsConceded: Int,
    val gamesPlayed: Int,
    val wins: Int,
    val winRate: Double,
    val winRateScore: Double
)

data class PartnerStats(
    val partner: User,
    val gamesTogether: Int
)

data class UserGoalDetails(
    val user: User,
    val goalsScored: Int,
    val goalsConceded: Int,
    val savesMade: Int,
    val gamesWithGoals: Int,
    val totalGames: Int,
    val goalScenarios: Map<RoundTSGameEntity, GoalScenario>
)

data class GoalScenario(
    val goalsScored: Int,
    val goalsConceded: Int,
    val savesMade: Int
)

data class PlayerGoalCount(
    val player: User,
    val goals: Int
)

data class GameGoalStats(
    val gameId: Long,
    val redTeamGoals: Int,
    val blueTeamGoals: Int,
    val topScorers: List<PlayerGoalCount>,
    val totalGoals: Int
)

data class PlayerWinRateStat(
    val user: User,
    val wins: Int,
    val winRate: Double,
    val winRateScore: Double
)

data class PLayerStats(
    val user: Long,
    val totalGames: Int,
    val wins: Int,
    val winRate: Double,
    val winRateScore: Double,
    val totalGoals: Int,
    val totalGoalsConceded: Int,
)