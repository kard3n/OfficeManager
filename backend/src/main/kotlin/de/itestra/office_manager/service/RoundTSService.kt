package de.itestra.office_manager.service

import de.itestra.office_manager.db.games.RoundTSGoalsRepository
import de.itestra.office_manager.db.games.RoundTSRepository
import de.itestra.office_manager.dto.games.roundst.PlayerStatDto
import de.itestra.office_manager.dto.games.roundst.PlayerWinRateStatDto
import de.itestra.office_manager.dto.games.roundst.RoundTSUserStatsResponseDto
import de.itestra.office_manager.dto.games.roundst.TopPlayersResponseDto
import de.itestra.office_manager.mapper.RoundTSMapper
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.RoundTSGame
import de.itestra.office_manager.model.games.roundst.Goals
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.concurrent.ConcurrentHashMap
import kotlin.NoSuchElementException
import kotlin.random.Random

@Service
class RoundTSService(
    private val roundTSRepository: RoundTSRepository,
    private val mapper: RoundTSMapper,
    private val userService: UserService,
    private val roundTSGoalsRepository: RoundTSGoalsRepository,
    private val roundTSGameStatisticsService: RoundTSGameStatisticsService
) {

    private val activeGames = GameCache()

    /**
     * Creates a new game and assigns players to their roles.
     */
    fun createNewGame(
        user: User,
        players: List<Long>,
        redKeeper: Long?,
        redPlayer: Long?,
        blueKeeper: Long?,
        bluePlayer: Long?
    ): RoundTSGame {
        players.forEach { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }
        redKeeper?.let { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }
        redPlayer?.let { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }
        blueKeeper?.let { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }
        bluePlayer?.let { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }

        require(!activeGames.containsGameForUser(user.id)) {
            "User ${user.id} already has an active game"
        }

        val ids = listOfNotNull(redKeeper, redPlayer, blueKeeper, bluePlayer)

        require(ids.size == ids.toSet().size) {
            "Duplicate IDs in starter positions: ${ids.groupBy { it }
                .filter { it.value.size > 1 }
                .keys}"
        }

        val starter = players.filter { it !in ids }.toMutableList()

        require(starter.size + ids.size >= 4) {"Not enough Players"}


        val id = UniqueIdGenerator.generate()


        val newGame = RoundTSGame(
            gameId = id,
            gameOwner = user.id,
            redKeeperId = redKeeper ?: starter.removeFirst(),
            redPlayerId = redPlayer ?: starter.removeFirst(),
            blueKeeperId = blueKeeper ?: starter.removeFirst(),
            bluePlayerId = bluePlayer ?: starter.removeFirst(),
            players = starter,
            eliminatedPlayers = mutableListOf<Long>(),
            blueScore = 0,
            redScore = 0,
            scores = mutableListOf<Goals>(),
        )

        activeGames.add(newGame)
        return newGame
    }

    /**
     * Registers a goal for the red team.
     * If there are players in the queue, the blue keeper is eliminated and with the blue Fieldplayer.
     * Fieldplayer ist replaced by first person in players que.
     */
    fun redGoal(gameId: Long): RoundTSGame {
        val game = activeGames.getById(gameId)
        if (game != null) {
            game.scores += Goals(game.gameId, game.redPlayerId, game.redKeeperId, game.blueKeeperId, game.bluePlayerId)
            if (game.players.isNotEmpty()) {
                game.eliminatedPlayers += game.blueKeeperId
                game.blueKeeperId = game.bluePlayerId
                game.bluePlayerId = game.players.first()
                game.players = game.players.drop(1)
                activeGames.replace(game)
                return game
            } else {
                game.redScore += 1
                activeGames.replace(game)
                return game
            }
        } else {
            throw NoSuchElementException("Game with the id $gameId does not exist")
        }
    }

    /**
     * Registers a goal for the blue team.
     * If there are players in the queue, the red keeper is eliminated and replaced with the red Fieldplayer.
     * Fieldplayer ist replaced by first person in players que.
     */
    fun blueGoal(gameId: Long): RoundTSGame {
        val game = activeGames.getById(gameId)
        if (game != null) {
            game.scores += Goals(game.gameId, game.bluePlayerId, game.blueKeeperId, game.redKeeperId, game.redPlayerId)
            if (game.players.isNotEmpty()) {
                game.eliminatedPlayers += game.redKeeperId
                game.redKeeperId = game.redPlayerId
                game.redPlayerId = game.players.first()
                game.players = game.players.drop(1)
                activeGames.replace(game)
                return game
            } else {
                game.blueScore += 1
                activeGames.replace(game)
                return game
            }
        } else {
            throw NoSuchElementException("Game with the id $gameId does not exist")
        }
    }


    /**
     * Ends the game, saves it to the database and removes it from the active games.
     */
    @Transactional
    fun endGame(gameId: Long): RoundTSGame {
        val game = activeGames.getById(gameId)
            ?: throw NoSuchElementException("Game with the id $gameId does not exist")

        roundTSRepository.save(mapper.toGameEntity(game))

        game.scores.forEach { score ->
            roundTSGoalsRepository.save(mapper.toGoalsEntity(score))
        }
        activeGames.removeById(gameId)
        return game
    }

    /**
     * Returns an active game by its id.
     */
    fun getActiveGameById(gameId: Long): RoundTSGame {
        return activeGames.getById(gameId)
            ?: throw NoSuchElementException("Active game with the id $gameId does not exist")
    }

    /**
     * Returns the active game of a given user.
     */
    fun getActiveGameByUserId(user: User): RoundTSGame {
        return activeGames.getByUserId(user.id)
            ?: throw NoSuchElementException("Active game for User with id ${user.id} does not exist")
    }

    /**
     * Adds players to the queue of an active game.
     */
    fun addPlayers(players: List<Long>, gameId: Long): RoundTSGame {
        return activeGames.getById(gameId)?.let { game ->
            players.forEach { id -> requireNotNull(userService.getUserById(id)) { "User with id $id doesn't exist" } }
            game.players += players
            activeGames.replace(game)
            return game
        } ?: throw NoSuchElementException("Active game with the id $gameId does not exist")
    }

    /**
     * Removes an active player from the game and replaces them with the next player in the queue.
     * The removed player is added to the dead players list.
     * Requires at least one player in the queue to replace the removed player.
     * Throws NoSuchElementException if the game or the player does not exist.
     */
    fun removeActivePlayer(userId: Long, gameId: Long): RoundTSGame {
        activeGames.getById(gameId)?.let { game ->
            require(game.players.isNotEmpty()) { "number of players must be at least 4" }
            var activePlayers = game.players.toMutableList()
            when (userId) {
                game.redPlayerId -> {
                    game.eliminatedPlayers += game.redPlayerId
                    game.redPlayerId = activePlayers.removeFirst()
                    game.players = activePlayers

                    activeGames.replace(game)
                    return game
                }

                game.redKeeperId -> {
                    game.eliminatedPlayers += game.redKeeperId
                    game.redKeeperId = activePlayers.removeFirst()
                    game.players = activePlayers


                    activeGames.replace(game)
                    return game
                }

                game.bluePlayerId -> {
                    game.eliminatedPlayers += game.bluePlayerId
                    game.bluePlayerId = activePlayers.removeFirst()
                    game.players = activePlayers


                    activeGames.replace(game)
                    return game
                }

                game.blueKeeperId -> {
                    game.eliminatedPlayers += game.blueKeeperId
                    game.blueKeeperId = activePlayers.removeFirst()
                    game.players = activePlayers


                    activeGames.replace(game)
                    return game
                }

                else -> throw NoSuchElementException("Active game with the id $gameId does not exist")
            }
        } ?: throw NoSuchElementException("Active game with the id $gameId does not exist")

    }

    /**
     * Skips an active player by moving them to the end of the queue.
     * The next player in the queue takes their position.
     * Requires at least one player in the queue to replace the skipped player.
     * Throws NoSuchElementException if the game or the player does not exist.
     */
    fun skippActivePlayer(userId: Long, gameId: Long): RoundTSGame {
        activeGames.getById(gameId)?.let { game ->
            require(game.players.isNotEmpty()) { "number of players must be at least 4" }
            var activePlayers = game.players.toMutableList()
            when (userId) {
                game.redPlayerId -> {
                    activePlayers += game.redPlayerId
                    game.redPlayerId = activePlayers.removeFirst()
                    game.players = activePlayers

                    activeGames.replace(game)
                    return game
                }

                game.redKeeperId -> {
                    activePlayers += game.redKeeperId
                    game.redKeeperId = activePlayers.removeFirst()
                    game.players = activePlayers

                    activeGames.replace(game)
                    return game
                }

                game.bluePlayerId -> {
                    activePlayers += game.bluePlayerId
                    game.bluePlayerId = activePlayers.removeFirst()
                    game.players = activePlayers

                    activeGames.replace(game)
                    return game
                }

                game.blueKeeperId -> {
                    activePlayers += game.blueKeeperId
                    game.blueKeeperId = activePlayers.removeFirst()
                    game.players = activePlayers

                    activeGames.replace(game)
                    return game
                }

                else -> throw NoSuchElementException("Active game with the id $gameId does not exist")
            }
        } ?: throw NoSuchElementException("Active game with the id $gameId does not exist")

    }

    fun removePlayerFromQueue(userId: Long, gameId: Long): RoundTSGame {
        activeGames.getById(gameId)?.let { game ->
            if (game.players.isEmpty() || !game.players.contains(userId)) {
                throw NoSuchElementException("Player with id $gameId does not exist")
            } else {
                game.players -= userId
                activeGames.replace(game)
                return game
            }
        } ?: throw NoSuchElementException("Active game with the id $gameId does not exist")
    }

    fun clearAllActiveGames() {
        activeGames.clear()
    }

    fun statsForUserById(user: User) : RoundTSUserStatsResponseDto {
        val games = roundTSGameStatisticsService.getUserWinLossStats(user)
        val goals = roundTSGameStatisticsService.getUserGoalDetails(user)

        return RoundTSUserStatsResponseDto(
            userId = user.id,
            wins = games.wins,
            losses = games.losses,
            totalGames = games.totalGames,
            goalsScored = goals.goalsScored,
            goalsConceded = goals.goalsConceded,
            savesMade = goals.savesMade,
            gamesWithGoals = goals.gamesWithGoals,


        )
    }

    fun allTopStatistics(): TopPlayersResponseDto {
        val topPlayers = roundTSGameStatisticsService.getBestPlayersWithStats()
        return TopPlayersResponseDto(
            bestScorer = topPlayers.bestScorer?.let { PlayerStatDto(it.user.id, it.value) },
            bestConcededGoals = topPlayers.bestConcededGoal?.let { PlayerStatDto(it.user.id, it.value) },
            mostGamesPlayed = topPlayers.bestGamesPlayed?.let { PlayerStatDto(it.user.id, it.value) },
            bestWinRate = topPlayers.bestWinRate?.let {
                PlayerWinRateStatDto(
                    userId = it.user.id,
                    wins = it.wins,
                    winRate = it.winRate,
                    winRateScore = it.winRateScore
                )
            },
        )
    }

    fun allstatistics(): MutableList<PLayerStats> {
        return roundTSGameStatisticsService.getAllStatsforAllUser()
    }

}

class GameCache {
    /** Maps game id to game state */
    private val gamesById = ConcurrentHashMap<Long, RoundTSGame>()

    /** Maps user id to game id */
    private val userIdToGameId = ConcurrentHashMap<Long, Long>()

    /**
     * Adds a new game to the repository.
     */
    fun add(game: RoundTSGame) {
        gamesById[game.gameId] = game
        userIdToGameId[game.gameOwner] = game.gameId
    }

    /**
     * Returns a game by its id, or null if not found.
     */
    fun getById(gameId: Long): RoundTSGame? = gamesById[gameId]

    /**
     * Returns a game by the owner's user id.
     */
    fun getByUserId(userId: Long): RoundTSGame? {
        userIdToGameId[userId]?.let { gameId ->
            return gamesById[gameId]
        } ?: throw NoSuchElementException("Active game for user with id $userId does not exist")
    }

    /**
     * Removes a game by its id.
     */
    fun removeById(gameId: Long) {
        gamesById[gameId]?.let { game ->
            userIdToGameId.remove(game.gameOwner)
            gamesById.remove(gameId)
        } ?: throw NoSuchElementException("Active game with the id $gameId does not exist")

    }

    /**
     * Removes a game by the owner's user id.
     */
    fun removeByUserId(userId: Long) {
        userIdToGameId[userId]?.let { gameId ->
            userIdToGameId.remove(userId)
            gamesById.remove(gameId)
        } ?: throw NoSuchElementException("Active game for user with id $userId does not exist")
    }

    /**
     * Replaces an existing game with an updated version.
     */
    fun replace(newGame: RoundTSGame): Boolean {
        gamesById.replace(newGame.gameId, newGame)
        userIdToGameId.replace(newGame.gameOwner, newGame.gameId)
        return true
    }

    /**
     * Clears all games from the activeGames repository.
     */
    fun clear() {
        gamesById.clear()
        userIdToGameId.clear()
    }

    /**
     * Returns the number of active games.
     */
    fun size(): Int = gamesById.size

    /**
     * Checks if a User has an aktive Game
     */
    fun containsGameForUser(userId: Long): Boolean = userIdToGameId.containsKey(userId)
}

object UniqueIdGenerator {
    private val usedIds = mutableSetOf<Long>()

    fun generate(): Long {
        var id: Long
        do {
            id = Random.nextLong(1_000_000_000L, 10_000_000_000L)
        } while (!usedIds.add(id))
        return id
    }
}