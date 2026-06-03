package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.games.roundst.*
import de.itestra.office_manager.mapper.RoundTSMapper
import de.itestra.office_manager.model.games.roundst.RoundTSGame
import de.itestra.office_manager.service.PLayerStats
import de.itestra.office_manager.service.RoundTSService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/games/roundts")
class RoundTSController(
    private val roundTSService: RoundTSService,
    private val mapper: RoundTSMapper,
    private val userService: UserService
) {

    /**
     * Creates a new game and if not specified automatically assigns the random 4 players to their roles.
     * The remaining players are stored as a queue.
     */
    @Operation(summary = "Creates a new game and if not specified automatically assigns the random 4 players to their roles. The remaining players are stored as a queue.")
    @PostMapping("/newgame")
    fun startGame(@Valid @RequestBody newGame: RoundTSNewGameRequestDto): RoundTSNewGameResponseDto {
        return mapper.toRoundTSNewGameResponseDto(
            roundTSService.createNewGame(
                user = userService.getCurrentUserNotNullable(),
                players = newGame.players,
                redKeeper = newGame.redKeeperId,
                redPlayer = newGame.redPlayerId,
                blueKeeper = newGame.blueKeeperId,
                bluePlayer = newGame.bluePlayerId,
            )
        )
    }

    /**
     * Registers a goal for the red team.
     * If there are players in the queue, the blue keeper is eliminated and replaced.
     */
    @Operation(summary = "Registers a goal for the red team. If players are in the queue, the blue keeper is eliminated and replaced.")
    @PostMapping("/redgoal")
    fun redGoal(@RequestBody req: GameIdRequestDto): RoundTSGame {
        return roundTSService.redGoal(req.gameId)
    }

    /**
     * Registers a goal for the blue team.
     * If there are players in the queue, the red keeper is eliminated and replaced.
     */
    @Operation(summary = "Registers a goal for the blue team. If players are in the queue, the red keeper is eliminated and replaced.")
    @PostMapping("/bluegoal")
    fun blueGoal(@RequestBody req: GameIdRequestDto): RoundTSGame {
        return roundTSService.blueGoal(req.gameId)
    }

    /**
     * Ends the game, saves it to the database and removes it from the active games.
     */
    @Operation(summary = "Ends the game, saves it to the database and removes it from the active games.")
    @PostMapping("/endgame")
    fun endGame(@RequestBody req: GameIdRequestDto): RoundTSGame {
        return roundTSService.endGame(req.gameId)
    }

    /**
     * Returns an active game by its id.
     */
    @Operation(summary = "Returns an active game by its id.")
    @PostMapping
    fun getGameById(@RequestBody req: GameIdRequestDto): RoundTSGame {
        return roundTSService.getActiveGameById(req.gameId)
    }

    /**
     * Returns the active game of the currently logged in user.
     */
    @Operation(summary = "Returns the active game of the currently logged in user.")
    @GetMapping
    fun getCurrentGameForUser(): ResponseEntity<Any> {
        return try {
            val game = roundTSService.getActiveGameByUserId(userService.getCurrentUserNotNullable())
            ResponseEntity.ok(game)
        } catch (e: Exception) {
            ResponseEntity.noContent().build()
        }
    }

    /**
     * Adds players to the queue of an active game.
     */
    @Operation(summary = "Adds players to the queue of an active game.")
    @PostMapping("/addplayers")
    fun addPlayers(@Valid @RequestBody req: AddPlayersRequestDto): RoundTSGame {
        return roundTSService.addPlayers(req.users, req.gameId)
    }

    /**
     * Removes an active player from the game.
     * The next player in the queue takes their position.
     */
    @Operation(summary = "Removes an active player from the game. The next player in the queue takes their position.")
    @PostMapping("/removeplayer")
    fun removeActivePlayer(@Valid @RequestBody req: PlayerActionRequestDto): RoundTSGame {
        return roundTSService.removeActivePlayer(req.userId, req.gameId)
    }

    /**
     * Skips an active player, moving them to the end of the queue.
     * The next player in the queue takes their position.
     */
    @Operation(summary = "Skips an active player, moving them to the end of the queue. The next player in the queue takes their position.")
    @PostMapping("/skipplayer")
    fun skipPlayer(@Valid @RequestBody req: PlayerActionRequestDto): RoundTSGame {
        return roundTSService.skippActivePlayer(req.userId, req.gameId)
    }

    /**
     * Removes a player from the queue.
     */
    @Operation(summary = "Removes a player from que")
    @PostMapping("/removeplayerqueue")
    fun removePlayerFromQueue(@Valid @RequestBody req: PlayerActionRequestDto): RoundTSGame {
        return roundTSService.removePlayerFromQueue(req.userId, req.gameId)
    }

    /**
     * Returns Users statistics.
     */
    @Operation(summary = "Gets statistics for a User by Id")
    @GetMapping("/statistics")
    fun getStatistics(): RoundTSUserStatsResponseDto{
        return roundTSService.statsForUserById(userService.getCurrentUserNotNullable())
    }

    /**
     * Returns best player.
     */
    @Operation(summary = "Gets Top Player")
    @GetMapping("/alltopstatistics")
    fun allTopStatistics(): TopPlayersResponseDto{
        return roundTSService.allTopStatistics()
    }

    /**
     * Returns statistics for all Users who played.
     */
    @Operation(summary = "Gets statistics for all Users who played")
    @GetMapping("/allstatistics")
    fun allstatistics(): List<PLayerStatsDto> {
        val stats = mutableListOf<PLayerStatsDto>()
        roundTSService.allstatistics().forEach() { stat ->
            stats.add(mapper.toPlayerDto(stat))
        }
        return stats
    }

}