package de.itestra.office_manager.service

import de.itestra.office_manager.db.games.RoundTSGoalsRepository
import de.itestra.office_manager.db.games.RoundTSRepository
import de.itestra.office_manager.mapper.RoundTSMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.RoundTSGoalsEntity
import de.itestra.office_manager.model.games.roundst.RoundTSGame
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import io.mockk.*
import jakarta.persistence.EntityManager
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import kotlin.test.assertContains
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class RoundTSServiceTest {
    private lateinit var roundTSRepository: RoundTSRepository
    private lateinit var roundTSService: RoundTSService
    private lateinit var testUser1: User
    private lateinit var testUser2: User
    private lateinit var tU1Game: RoundTSGame
    private lateinit var roundTSMapper: RoundTSMapper
    private lateinit var em: EntityManager
    private lateinit var userService: UserService
    private lateinit var roundTSGameStatisticsService: RoundTSGameStatisticsService
    private lateinit var roundTSGoalsRepository: RoundTSGoalsRepository

    @BeforeEach
    fun setUp() {
        roundTSGameStatisticsService = mockk()
        roundTSGoalsRepository = mockk()
        roundTSRepository = mockk()
        em = mockk()
        every { em.getReference(User::class.java, any<Long>()) } answers {
            val id = secondArg<Long>()
            User(
                id = id,
                username = "u$id",
                preferredUsername = "u$id",
                picture = "",
                profile = "",
                exp = "",
                iat = "",
                drinksCoffee = false,
                mattermostId = "",
                mattermostLanguage = "de",
                roles = mutableSetOf(Role.ROLE_USER)
            )
        }
        every { roundTSRepository.save(any()) } answers { firstArg() }
        roundTSMapper = RoundTSMapper(em)
        userService = mockk()
        val existing = setOf(1L, 2L, 3L, 4L, 5L, 6L, 10L, 11L, 20L, 21L, 22L, 23L, 24L, 25L, 26L)
        every { userService.getUserById(any()) } answers {
            val id = firstArg<Long>()
            if (id in existing) {
                User(
                    id = id,
                    username = "u$id",
                    preferredUsername = "u$id",
                    picture = "",
                    profile = "",
                    exp = "",
                    iat = "",
                    drinksCoffee = false,
                    mattermostId = "",
                    mattermostLanguage = "de",
                    roles = mutableSetOf(Role.ROLE_USER)
                )
            } else {
                throw NoSuchElementException("User $id does not exist")
            }
        }
        every { em.getReference(RoundTSGameEntity::class.java, any<Long>()) } answers {
            val id = secondArg<Long>()
            RoundTSGameEntity(
                gameId = id,
                gameOwner = em.getReference(User::class.java, 1L),
                winnerKeeper = em.getReference(User::class.java, 1L),
                winnerPlayer = em.getReference(User::class.java, 2L),
                looserKeeper = em.getReference(User::class.java, 3L),
                looserPlayer = em.getReference(User::class.java, 4L),
                players = mutableListOf(em.getReference(User::class.java, 5L)),
                blueScore = 0,
                redScore = 0,
                redWin = false
            )
        }
        every { roundTSGoalsRepository.save(any<RoundTSGoalsEntity>()) } answers {
            val entity = firstArg<RoundTSGoalsEntity>()
            entity.copy(id = 1L)
        }
        roundTSService = RoundTSService(roundTSRepository, roundTSMapper, userService, roundTSGoalsRepository, roundTSGameStatisticsService)
        testUser1 = User(
            1,
            username = "test_user1",
            preferredUsername = "Test User1",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )
        testUser2 = User(
            2,
            username = "test_user2",
            preferredUsername = "Test User2",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )
        roundTSService.clearAllActiveGames()
        tU1Game = roundTSService.createNewGame(
            user = testUser1,
            players = mutableListOf(20L, 22L, 23L, 24L, 25L, 26L),
            redKeeper = 1L,
            redPlayer = 2L,
            blueKeeper = 3L,
            bluePlayer = 4L
        )
    }

    // ==================== createNewGame ====================
    @Test
    fun `createNewGame - with assigned roles`() {
        val players = mutableListOf(21L, 22L, 23L, 24L, 25L, 26L)
        val game = roundTSService.createNewGame(
            user = testUser2,
            players = players,
            redKeeper = 1L,
            redPlayer = 2L,
            blueKeeper = 3L,
            bluePlayer = 4L
        )
        assertNotNull(game)
        assertEquals(1L, game.redKeeperId)
        assertEquals(2L, game.redPlayerId)
        assertEquals(3L, game.blueKeeperId)
        assertEquals(4L, game.bluePlayerId)
    }

    @Test
    fun `createNewGame - with random roles`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        val game = roundTSService.createNewGame(
            user = testUser2,
            players = players,
            redKeeper = null,
            redPlayer = null,
            blueKeeper = null,
            bluePlayer = null
        )
        assertNotNull(game)
        assertNotNull(game.redKeeperId)
        assertNotNull(game.redPlayerId)
        assertNotNull(game.blueKeeperId)
        assertNotNull(game.bluePlayerId)
    }

    @Test
    fun `createNewGame - empty players throws`() {
        assertThrows<IllegalArgumentException> {
            roundTSService.createNewGame(
                user = testUser1,
                players = emptyList(),
                redKeeper = null,
                redPlayer = null,
                blueKeeper = null,
                bluePlayer = null
            )
        }
    }

    @Test
    fun `createNewGame - active game exists throws`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        assertThrows<IllegalArgumentException> {
            roundTSService.createNewGame(
                user = testUser1,
                players = players,
                redKeeper = null,
                redPlayer = null,
                blueKeeper = null,
                bluePlayer = null
            )
        }
    }

    @Test
    fun `createNewGame - unknown player in list throws`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L, 30L)
        assertThrows<NoSuchElementException> {
            roundTSService.createNewGame(
                user = testUser1,
                players = players,
                redKeeper = null,
                redPlayer = null,
                blueKeeper = null,
                bluePlayer = null
            )
        }
    }

    @Test
    fun `createNewGame - unknown keeper throws`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        assertThrows<NoSuchElementException> {
            roundTSService.createNewGame(
                user = testUser1,
                players = players,
                redKeeper = 30L,
                redPlayer = null,
                blueKeeper = null,
                bluePlayer = null
            )
        }
    }

    @Test
    fun `createNewGame - duplicate starter positions throws`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        assertThrows<IllegalArgumentException> {
            roundTSService.createNewGame(
                user = testUser2,
                players = players,
                redKeeper = 1L,
                redPlayer = 1L,
                blueKeeper = 3L,
                bluePlayer = 4L
            )
        }
    }

    @Test
    fun `createNewGame - duplicate ids across positions throws`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        assertThrows<IllegalArgumentException> {
            roundTSService.createNewGame(
                user = testUser2,
                players = players,
                redKeeper = 1L,
                redPlayer = 2L,
                blueKeeper = 3L,
                bluePlayer = 1L
            )
        }
    }

    @Test
    fun `createNewGame - starters not in players list`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 20L, 21L, 22L)
        val game = roundTSService.createNewGame(
            user = testUser2,
            players = players,
            redKeeper = 1L,
            redPlayer = 2L,
            blueKeeper = 3L,
            bluePlayer = 4L
        )
        assertTrue(!game.players.contains(1L))
        assertTrue(!game.players.contains(2L))
        assertTrue(!game.players.contains(3L))
        assertTrue(!game.players.contains(4L))
    }

    @Test
    fun `createNewGame - auto assigned not in players list`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        val game = roundTSService.createNewGame(
            user = testUser2,
            players = players,
            redKeeper = null,
            redPlayer = null,
            blueKeeper = null,
            bluePlayer = null
        )
        assertTrue(!game.players.contains(game.redKeeperId))
        assertTrue(!game.players.contains(game.redPlayerId))
        assertTrue(!game.players.contains(game.blueKeeperId))
        assertTrue(!game.players.contains(game.bluePlayerId))
    }

    @Test
    fun `createNewGame - partial assigned not in players list`() {
        val players = mutableListOf(1L, 2L, 3L, 4L, 5L, 6L)
        val game = roundTSService.createNewGame(
            user = testUser2,
            players = players,
            redKeeper = 1L,
            redPlayer = null,
            blueKeeper = null,
            bluePlayer = null
        )
        assertTrue(!game.players.contains(game.redKeeperId))
        assertTrue(!game.players.contains(game.redPlayerId))
        assertTrue(!game.players.contains(game.blueKeeperId))
        assertTrue(!game.players.contains(game.bluePlayerId))
    }

    // ==================== redGoal ====================
    @Test
    fun `redGoal - not increments red score`() {
        val updatedGame = roundTSService.redGoal(tU1Game.gameId)
        assertEquals(0, updatedGame.redScore)
    }

    @Test
    fun `redGoal - replaces blue keeper from queue`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.redGoal(tU1Game.gameId)
        assertEquals(oldGameState.bluePlayerId, updatedGame.blueKeeperId)
        assertContains(tU1Game.eliminatedPlayers, oldGameState.blueKeeperId)
        assertContains(oldGameState.players, updatedGame.bluePlayerId)
        assertEquals(updatedGame.bluePlayerId, oldGameState.players.first())
    }

    @Test
    fun `redGoal - empty queue keeps players`() {
        tU1Game.players = emptyList()
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.redGoal(tU1Game.gameId)
        assertEquals(updatedGame.blueKeeperId, oldGameState.blueKeeperId)
        assertEquals(updatedGame.bluePlayerId, oldGameState.bluePlayerId)
        assertEquals(updatedGame.redKeeperId, oldGameState.redKeeperId)
        assertEquals(updatedGame.redPlayerId, oldGameState.redPlayerId)
        assertEquals(1, updatedGame.redScore)
    }

    @Test
    fun `redGoal - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.redGoal(999L)
        }
    }

    // ==================== blueGoal ====================
    @Test
    fun `blueGoal - not increments blue score`() {
        val updatedGame = roundTSService.blueGoal(tU1Game.gameId)
        assertEquals(0, updatedGame.blueScore)
    }

    @Test
    fun `blueGoal - replaces red keeper from queue`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.blueGoal(tU1Game.gameId)
        assertEquals(oldGameState.redPlayerId, updatedGame.redKeeperId)
        assertContains(tU1Game.eliminatedPlayers, oldGameState.redKeeperId)
        assertContains(oldGameState.players, updatedGame.redPlayerId)
        assertEquals(updatedGame.redPlayerId, oldGameState.players.first())
    }

    @Test
    fun `blueGoal - empty queue keeps players`() {
        tU1Game.players = emptyList()
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.blueGoal(tU1Game.gameId)
        assertEquals(updatedGame.blueKeeperId, oldGameState.blueKeeperId)
        assertEquals(updatedGame.bluePlayerId, oldGameState.bluePlayerId)
        assertEquals(updatedGame.redKeeperId, oldGameState.redKeeperId)
        assertEquals(updatedGame.redPlayerId, oldGameState.redPlayerId)
        assertEquals(1, updatedGame.blueScore)
    }

    @Test
    fun `blueGoal - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.blueGoal(999L)
        }
    }

    // ==================== endGame ====================
    @Test
    fun `endGame - persists snapshot and removes active game`() {
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)
        roundTSService.redGoal(tU1Game.gameId)

        val expected = roundTSService.getActiveGameById(tU1Game.gameId)
        val savedSlot = slot<RoundTSGameEntity>()
        roundTSService.endGame(tU1Game.gameId)
        verify(exactly = 1) { roundTSRepository.save(capture(savedSlot)) }
        val saved = savedSlot.captured
        assertEquals(expected.gameId, saved.gameId)
        assertEquals(expected.gameOwner, saved.gameOwner.id)
        assertEquals(expected.redKeeperId, saved.winnerKeeper.id)
        assertEquals(expected.redPlayerId, saved.winnerPlayer.id)
        assertEquals(expected.blueKeeperId, saved.looserKeeper.id)
        assertEquals(expected.bluePlayerId, saved.looserPlayer.id)
        assertThrows<NoSuchElementException> {
            roundTSService.getActiveGameById(expected.gameId)
        }
        confirmVerified(roundTSRepository)
    }

    @Test
    fun `endGame - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.endGame(999L)
        }
    }

    // ==================== getActiveGameById ====================
    @Test
    fun `getActiveGameById - returns game`() {
        val foundGame = roundTSService.getActiveGameById(tU1Game.gameId)
        assertEquals(tU1Game, foundGame)
    }

    @Test
    fun `getActiveGameById - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.getActiveGameById(999L)
        }
    }

    // ==================== getActiveGameByUserId ====================
    @Test
    fun `getActiveGameByUserId - returns game`() {
        val foundGame = roundTSService.getActiveGameByUserId(testUser1)
        assertEquals(tU1Game, foundGame)
    }

    @Test
    fun `getActiveGameByUserId - no game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.getActiveGameByUserId(testUser2)
        }
    }

    // ==================== addPlayers ====================
    @Test
    fun `addPlayers - adds to queue`() {
        val newPlayers = listOf(10L, 11L)
        val updatedGame = roundTSService.addPlayers(newPlayers, tU1Game.gameId)
        assert(updatedGame.players.containsAll(newPlayers))
    }

    @Test
    fun `addPlayers - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.addPlayers(listOf(10L), 999L)
        }
    }

    @Test
    fun `addPlayers - unknown user throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.addPlayers(listOf(30L), tU1Game.gameId)
        }
    }

    // ==================== removeActivePlayer ====================
    @Test
    fun `removeActivePlayer - removes red player`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.removeActivePlayer(tU1Game.redPlayerId, tU1Game.gameId)
        assertEquals(oldGameState.players.first(), updatedGame.redPlayerId)
    }

    @Test
    fun `removeActivePlayer - removes red keeper`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.removeActivePlayer(tU1Game.redKeeperId, tU1Game.gameId)
        assertEquals(oldGameState.players.first(), updatedGame.redKeeperId)
    }

    @Test
    fun `removeActivePlayer - removes blue player`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.removeActivePlayer(tU1Game.bluePlayerId, tU1Game.gameId)
        assertEquals(oldGameState.players.first(), updatedGame.bluePlayerId)
    }

    @Test
    fun `removeActivePlayer - removes blue keeper`() {
        val oldGameState = tU1Game.copy()
        val updatedGame = roundTSService.removeActivePlayer(tU1Game.blueKeeperId, tU1Game.gameId)
        assertEquals(oldGameState.players.first(), updatedGame.blueKeeperId)
    }

    @Test
    fun `removeActivePlayer - empty queue throws`() {
        assertThrows<IllegalArgumentException> {
            tU1Game.players = emptyList()
            roundTSService.removeActivePlayer(tU1Game.redPlayerId, tU1Game.gameId)
        }
    }

    @Test
    fun `removeActivePlayer - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.removeActivePlayer(1L, 999L)
        }
    }

    @Test
    fun `removeActivePlayer - unknown player throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.removeActivePlayer(999L, tU1Game.gameId)
        }
    }

    // ==================== skippActivePlayer ====================
    @Test
    fun `skippActivePlayer - moves to end of queue`() {
        val oldGameState = tU1Game.copy()
        val redPlayerId = tU1Game.redPlayerId
        val updatedGame = roundTSService.skippActivePlayer(redPlayerId, tU1Game.gameId)
        assertEquals(oldGameState.players.first(), updatedGame.redPlayerId)
        assertContains(updatedGame.players, redPlayerId)
    }

    @Test
    fun `skippActivePlayer - empty queue throws`() {
        tU1Game.players = emptyList()
        assertThrows<IllegalArgumentException> {
            roundTSService.skippActivePlayer(tU1Game.redPlayerId, tU1Game.gameId)
        }
    }

    @Test
    fun `skippActivePlayer - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.skippActivePlayer(1L, 999L)
        }
    }

    @Test
    fun `skippActivePlayer - unknown player throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.skippActivePlayer(999L, tU1Game.gameId)
        }
    }

    // ==================== removePlayerFromQueue ====================
    @Test
    fun `removePlayerFromQueue - removes player`() {
        roundTSService.removePlayerFromQueue(20L, tU1Game.gameId)
        assertTrue(!tU1Game.players.contains(20L))
    }

    @Test
    fun `removePlayerFromQueue - empty queue throws`() {
        tU1Game.players = emptyList()
        assertThrows<NoSuchElementException> {
            roundTSService.removePlayerFromQueue(999L, tU1Game.gameId)
        }
    }

    @Test
    fun `removePlayerFromQueue - unknown game throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.skippActivePlayer(1L, 999L)
        }
    }

    @Test
    fun `removePlayerFromQueue - unknown player throws`() {
        assertThrows<NoSuchElementException> {
            roundTSService.removePlayerFromQueue(999L, tU1Game.gameId)
        }
    }
}