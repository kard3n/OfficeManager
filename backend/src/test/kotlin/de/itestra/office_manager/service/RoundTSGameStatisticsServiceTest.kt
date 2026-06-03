package de.itestra.office_manager.service

import de.itestra.office_manager.db.games.RoundTSGoalsRepository
import de.itestra.office_manager.db.games.RoundTSRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.games.roundst.RoundTSGoalsEntity
import de.itestra.office_manager.model.games.roundst.RoundTSGameEntity
import io.mockk.every
import io.mockk.mockk
import org.junit.jupiter.api.*
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RoundTSGameStatisticsServiceTest {

    private lateinit var gameRepository: RoundTSRepository
    private lateinit var goalsRepository: RoundTSGoalsRepository
    private lateinit var statisticsService: RoundTSGameStatisticsService
    private lateinit var testUser1: User
    private lateinit var testUser2: User
    private lateinit var testUser3: User
    private lateinit var testUser4: User
    private lateinit var testGame1: RoundTSGameEntity
    private lateinit var testGame2: RoundTSGameEntity
    private lateinit var testGame3: RoundTSGameEntity

    @BeforeEach
    fun setUp() {
        gameRepository = mockk()
        goalsRepository = mockk()
        statisticsService = RoundTSGameStatisticsService(gameRepository, goalsRepository)

        testUser1 = User(
            id = 1L,
            username = "user1",
            preferredUsername = "User One",
            picture = "",
            profile = "",
            exp = "",
            iat = "",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        testUser2 = User(
            id = 2L,
            username = "user2",
            preferredUsername = "User Two",
            picture = "",
            profile = "",
            exp = "",
            iat = "",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        testUser3 = User(
            id = 3L,
            username = "user3",
            preferredUsername = "User Three",
            picture = "",
            profile = "",
            exp = "",
            iat = "",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        testUser4 = User(
            id = 3L,
            username = "user4",
            preferredUsername = "User four",
            picture = "",
            profile = "",
            exp = "",
            iat = "",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        testGame1 = RoundTSGameEntity(
            gameId = 1L,
            gameOwner = testUser1,
            winnerKeeper = testUser1,
            winnerPlayer = testUser2,
            looserKeeper = testUser3,
            looserPlayer = testUser4,
            players = mutableListOf(testUser1, testUser2, testUser3),
            blueScore = 2,
            redScore = 3,
            redWin = true
        )

        testGame2 = RoundTSGameEntity(
            gameId = 2L,
            gameOwner = testUser2,
            winnerKeeper = testUser2,
            winnerPlayer = testUser3,
            looserKeeper = testUser1,
            looserPlayer = testUser4,
            players = mutableListOf(testUser1, testUser2, testUser3),
            blueScore = 1,
            redScore = 4,
            redWin = true
        )

        testGame3 = RoundTSGameEntity(
            gameId = 3L,
            gameOwner = testUser3,
            winnerKeeper = testUser3,
            winnerPlayer = testUser1,
            looserKeeper = testUser2,
            looserPlayer = testUser4,
            players = mutableListOf(testUser1, testUser2, testUser3),
            blueScore = 3,
            redScore = 2,
            redWin = false
        )
    }

    // ==================== getUserGameCount ====================

    @Test
    fun `getUserGameCount - should return correct game count for user`() {
        every { gameRepository.countByPlayersContaining(testUser1) } returns 3

        val count = statisticsService.getUserGameCount(testUser1)

        assertEquals(3, count)
    }

    @Test
    fun `getUserGameCount - should return zero when user has no games`() {
        every { gameRepository.countByPlayersContaining(testUser1) } returns 0

        val count = statisticsService.getUserGameCount(testUser1)

        assertEquals(0, count)
    }

    // ==================== getBestPlayersWithStats ====================
    @Test
    fun `getBestPlayersWithStats - best scorer`() {
        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns emptyList()

        val result = statisticsService.getBestPlayersWithStats()

        assertNotNull(result.bestScorer)
    }

    @Test
    fun `getBestPlayersWithStats - best win rate with min 5 games`() {
        val games = (1..5).map { i ->
            RoundTSGameEntity(
                gameId = i.toLong(),
                gameOwner = testUser1,
                winnerKeeper = testUser1,
                winnerPlayer = testUser2,
                looserKeeper = testUser3,
                looserPlayer = testUser4,
                players = mutableListOf(testUser1, testUser2, testUser3, testUser4),
                blueScore = 2,
                redScore = 3,
                redWin = true
            )
        }

        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3, testUser4)
        every { gameRepository.findAll() } returns games
        every { goalsRepository.findAll() } returns emptyList()

        val result = statisticsService.getBestPlayersWithStats()

        assertNotNull(result.bestWinRate)
        assertTrue(result.bestWinRate!!.winRate == 1.0)
        assertEquals(5, result.bestWinRate!!.wins)
    }

    @Test
    fun `getBestPlayersWithStats - null win rate when less than 5 games`() {
        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns emptyList()

        val result = statisticsService.getBestPlayersWithStats()

        assertNull(result.bestWinRate)
    }

    @Test
    fun `getBestPlayersWithStats - best conceded goals`() {
        val goalEntity1 = RoundTSGoalsEntity(
            id = 1L,
            gameId = testGame1,
            goalPlayerId = testUser1,
            goalKeeperId = testUser2,
            keeperId = testUser3,
            playerId = testUser4
        )
        val goalEntity2 = RoundTSGoalsEntity(
            id = 2L,
            gameId = testGame1,
            goalPlayerId = testUser1,
            goalKeeperId = testUser2,
            keeperId = testUser3,
            playerId = testUser4
        )

        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3, testUser4)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns listOf(goalEntity1, goalEntity2)

        val result = statisticsService.getBestPlayersWithStats()

        assertNotNull(result.bestConcededGoal)
        assertEquals(testUser3, result.bestConcededGoal!!.user)
        assertEquals(2, result.bestConcededGoal!!.value)
    }

    @Test
    fun `getBestPlayersWithStats - best scorer correctly`() {
        val goalEntity1 = RoundTSGoalsEntity(
            id = 1L,
            gameId = testGame1,
            goalPlayerId = testUser1,
            goalKeeperId = testUser2,
            keeperId = testUser3,
            playerId = testUser4
        )
        val goalEntity2 = RoundTSGoalsEntity(
            id = 2L,
            gameId = testGame1,
            goalPlayerId = testUser1,
            goalKeeperId = testUser2,
            keeperId = testUser3,
            playerId = testUser4
        )
        val goalEntity3 = RoundTSGoalsEntity(
            id = 3L,
            gameId = testGame2,
            goalPlayerId = testUser2,
            goalKeeperId = testUser1,
            keeperId = testUser3,
            playerId = testUser4
        )

        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3, testUser4)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns listOf(goalEntity1, goalEntity2, goalEntity3)

        val result = statisticsService.getBestPlayersWithStats()

        assertNotNull(result.bestScorer)
        assertEquals(testUser1, result.bestScorer!!.user)
        assertEquals(2, result.bestScorer!!.value)
    }

    @Test
    fun `getBestPlayersWithStats - null when no players`() {
        every { gameRepository.findDistinctPlayers() } returns emptyList()
        every { gameRepository.findAll() } returns emptyList()
        every { goalsRepository.findAll() } returns emptyList()

        val result = statisticsService.getBestPlayersWithStats()

        assertNull(result.bestScorer)
        assertNull(result.bestConcededGoal)
        assertNull(result.bestGamesPlayed)
        assertNull(result.bestWinRate)
    }

    @Test
    fun `getBestPlayersWithStats - most games played`() {
        val extraGame = RoundTSGameEntity(
            gameId = 4L,
            gameOwner = testUser1,
            winnerKeeper = testUser1,
            winnerPlayer = testUser2,
            looserKeeper = testUser3,
            looserPlayer = testUser4,
            players = mutableListOf(testUser1, testUser2),
            blueScore = 2,
            redScore = 3,
            redWin = true
        )

        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3, testUser4)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3, extraGame)
        every { goalsRepository.findAll() } returns emptyList()

        val result = statisticsService.getBestPlayersWithStats()

        assertNotNull(result.bestGamesPlayed)
        assertEquals(4, result.bestGamesPlayed!!.value)
    }

    // ==================== getMostFrequentPartners ====================

    @Test
    fun `getMostFrequentPartners - should return most frequent partners for user`() {
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1, testGame2, testGame3)

        val partners = statisticsService.getMostFrequentPartners(testUser1, 2)

        assertEquals(2, partners.size)
        assertTrue(partners.any { it.partner == testUser2 && it.gamesTogether == 3 })
        assertTrue(partners.any { it.partner == testUser3 && it.gamesTogether == 3 })
    }

    @Test
    fun `getMostFrequentPartners - should limit results based on parameter`() {
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1, testGame2, testGame3)

        val partners = statisticsService.getMostFrequentPartners(testUser1, 1)

        assertEquals(1, partners.size)
    }

    // ==================== getUserGoalDetails ====================

    @Test
    fun `getUserGoalDetails - should return correct goal statistics for user`() {
        val testGoals = listOf(
            RoundTSGoalsEntity(
                id = 1L,
                gameId = testGame1,
                playerId = testUser1,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 2L,
                gameId = testGame1,
                playerId = testUser2,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 3L,
                gameId = testGame2,
                playerId = testUser3,
                keeperId = testUser1,
                goalKeeperId = testUser1,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 4L,
                gameId = testGame3,
                playerId = testUser1,
                keeperId = testUser2,
                goalKeeperId = testUser2,
                goalPlayerId = testUser4,
            )
        )

        every { goalsRepository.findAllByPlayerId(testUser1.id) } returns testGoals.filter {
            it.playerId == testUser1 || it.keeperId == testUser1 || it.goalKeeperId == testUser1 || it.goalPlayerId == testUser1
        }
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(testUser1.id) } returns 3

        val goalDetails = statisticsService.getUserGoalDetails(testUser1)

        assertEquals(testUser1, goalDetails.user)
        assertEquals(0, goalDetails.goalsScored)
        assertEquals(1, goalDetails.goalsConceded)
        assertEquals(3, goalDetails.gamesWithGoals)
        assertEquals(3, goalDetails.totalGames)
        assertEquals(3, goalDetails.goalScenarios.size)
    }

    // ==================== getGameGoalStats ====================

    @Test
    fun `getGameGoalStats - should return correct goal statistics for game`() {
        val testGoals = listOf(
            RoundTSGoalsEntity(
                id = 1L,
                gameId = testGame1,
                playerId = testUser1,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 2L,
                gameId = testGame1,
                playerId = testUser2,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 2L,
                gameId = testGame1,
                playerId = testUser2,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 2L,
                gameId = testGame1,
                playerId = testUser2,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 3L,
                gameId = testGame1,
                playerId = testUser1,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            )

        )

        every { gameRepository.findById(1L) } returns java.util.Optional.of(testGame1)
        every { goalsRepository.findAllByGameId(testGame1) } returns testGoals

        val gameStats = statisticsService.getGameGoalStats(1L)

        assertEquals(1L, gameStats.gameId)
        assertEquals(3, gameStats.redTeamGoals)
        assertEquals(2, gameStats.blueTeamGoals)
        assertEquals(2, gameStats.topScorers.size)
        assertEquals(5, gameStats.totalGoals)
    }

    @Test
    fun `getGameGoalStats - should throw exception when game not found`() {
        every { gameRepository.findById(999L) } returns java.util.Optional.empty()

        assertThrows<IllegalArgumentException> {
            statisticsService.getGameGoalStats(999L)
        }
    }

    // ==================== getAllStatsforAllUser ====================

    @Test
    fun `getAllStatsforAllUser - should return stats for all players`() {
        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser2) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser3) } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns emptyList()
        every { goalsRepository.findAllByPlayerId(any()) } returns emptyList()
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(any()) } returns 0

        val result = statisticsService.getAllStatsforAllUser()

        assertEquals(3, result.size)
        assertTrue(result.any { it.user == testUser1.id })
        assertTrue(result.any { it.user == testUser2.id })
        assertTrue(result.any { it.user == testUser3.id })
    }

    @Test
    fun `getAllStatsforAllUser - should return empty list when no players`() {
        every { gameRepository.findDistinctPlayers() } returns emptyList()

        val result = statisticsService.getAllStatsforAllUser()

        assertTrue(result.isEmpty())
    }

    @Test
    fun `getAllStatsforAllUser - should return correct stats for each player`() {
        val testGoals = listOf(
            RoundTSGoalsEntity(
                id = 1L,
                gameId = testGame1,
                playerId = testUser1,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 2L,
                gameId = testGame1,
                playerId = testUser1,
                keeperId = testUser3,
                goalKeeperId = testUser3,
                goalPlayerId = testUser4,
            ),
            RoundTSGoalsEntity(
                id = 3L,
                gameId = testGame2,
                playerId = testUser2,
                keeperId = testUser1,
                goalKeeperId = testUser1,
                goalPlayerId = testUser4,
            )
        )

        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser2) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser3) } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns testGoals

        every { goalsRepository.findAllByPlayerId(testUser1.id) } returns testGoals.filter {
            it.playerId == testUser1 || it.keeperId == testUser1 ||
                    it.goalKeeperId == testUser1 || it.goalPlayerId == testUser1
        }
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(testUser1.id) } returns 2

        every { goalsRepository.findAllByPlayerId(testUser2.id) } returns testGoals.filter {
            it.playerId == testUser2 || it.keeperId == testUser2 ||
                    it.goalKeeperId == testUser2 || it.goalPlayerId == testUser2
        }
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(testUser2.id) } returns 1

        every { goalsRepository.findAllByPlayerId(testUser3.id) } returns emptyList()
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(testUser3.id) } returns 0

        val result = statisticsService.getAllStatsforAllUser()

        val user1Stats = result.find { it.user == testUser1.id }!!
        val user2Stats = result.find { it.user == testUser2.id }!!
        val user3Stats = result.find { it.user == testUser3.id }!!

        assertEquals(0, user1Stats.totalGoals)
        assertEquals(1, user1Stats.totalGoalsConceded)

        assertEquals(0, user2Stats.totalGoals)
        assertEquals(0, user2Stats.totalGoalsConceded)

        assertEquals(0, user3Stats.totalGoals)
        assertEquals(0, user3Stats.totalGoalsConceded)
    }

    @Test
    fun `getAllStatsforAllUser - should return correct win stats for each player`() {
        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1, testUser2, testUser3, testUser4)
        every { gameRepository.findAll() } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser2) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser3) } returns listOf(testGame1, testGame2, testGame3)
        every { gameRepository.findAllByPlayersContaining(testUser4) } returns listOf(testGame1, testGame2, testGame3)
        every { goalsRepository.findAll() } returns emptyList()
        every { goalsRepository.findAllByPlayerId(any()) } returns emptyList()
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(any()) } returns 0

        val result = statisticsService.getAllStatsforAllUser()

        val user1Stats = result.find { it.user == testUser1.id }!!

        assertEquals(3, user1Stats.totalGames)
        assertEquals(2, user1Stats.wins)
    }

    @Test
    fun `getAllStatsforAllUser - should return mutable list`() {
        every { gameRepository.findDistinctPlayers() } returns listOf(testUser1)
        every { gameRepository.findAll() } returns listOf(testGame1)
        every { gameRepository.findAllByPlayersContaining(testUser1) } returns listOf(testGame1)
        every { goalsRepository.findAll() } returns emptyList()
        every { goalsRepository.findAllByPlayerId(any()) } returns emptyList()
        every { goalsRepository.countDistinctGamesByPlayerOrKeeper(any()) } returns 0

        val result = statisticsService.getAllStatsforAllUser()

        assertTrue(result is MutableList<*>)
    }

}