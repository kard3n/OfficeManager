package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.lunch.*
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import io.mockk.every
import io.mockk.mockk
import io.mockk.slot
import io.mockk.verify
import java.time.Instant
import java.time.LocalDate
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class LunchServiceTest {
    private lateinit var restaurantRepository: RestaurantRepository
    private lateinit var lunchEventRepository: LunchEventRepository
    private lateinit var restaurantCandidateRepository: RestaurantCandidateRepository
    private lateinit var voteRepository: VoteRepository
    private lateinit var lunchOrderRepository: LunchOrderRepository
    private lateinit var lunchService: LunchService
    private lateinit var mattermostService: MattermostService
    private lateinit var translationService: TranslationService
    private lateinit var officeManagerConfiguration: OfficeManagerConfiguration
    
    private lateinit var testUser: User
    private lateinit var testAdminUser: User
    private lateinit var testRestaurant: Restaurant
    private lateinit var testRestaurant2: Restaurant
    private lateinit var testEvent: LunchEvent
    private lateinit var testCandidate: RestaurantCandidate
    
    @BeforeTest
    fun setup() {
        restaurantRepository = mockk()
        lunchEventRepository = mockk()
        restaurantCandidateRepository = mockk()
        voteRepository = mockk()
        lunchOrderRepository = mockk()
        mattermostService = mockk(relaxed = true)
        translationService = mockk(relaxed = true)
        officeManagerConfiguration = mockk(relaxed = true)
        
        lunchService = LunchService(
            restaurantRepository,
            lunchEventRepository,
            restaurantCandidateRepository,
            voteRepository,
            lunchOrderRepository,
            mattermostService,
            translationService,
            officeManagerConfiguration,
        )
        
        testUser = User(
            id = 1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )
        
        testAdminUser = User(
            id = 2,
            username = "admin_user",
            preferredUsername = "Admin User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_ADMIN, Role.ROLE_LUNCH_RESPONSIBLE)
        )
        
        testRestaurant = Restaurant(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu1",
            icon = "pizza-icon"
        )
        
        testRestaurant2 = Restaurant(
            id = 2,
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
        
        testEvent = LunchEvent(
            id = 1,
            date = LocalDate.now().plusDays(5),
            votingDeadline = Instant.now().plusSeconds(3600),
            orderDeadline = Instant.now().plusSeconds(7200),
            status = LunchEventStatus.VOTING,
            creator = testAdminUser,
            guestToken = UUID.randomUUID().toString()
        )
        
        testCandidate = RestaurantCandidate(
            id = 1,
            event = testEvent,
            restaurant = testRestaurant
        )
    }
        
    @Test
    fun testGetAllRestaurants() {
        val restaurants = listOf(testRestaurant, testRestaurant2)
        every { restaurantRepository.findAll() } returns restaurants
        
        val result = lunchService.getAllRestaurants()
        
        assertEquals(2, result.size)
        assertEquals("Pizza Paradiso", result[0].name)
        verify { restaurantRepository.findAll() }
    }
    
    @Test
    fun testGetRestaurantByIdSuccess() {
        every { restaurantRepository.findById(1) } returns Optional.of(testRestaurant)
        
        val result = lunchService.getRestaurantById(1)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Paradiso", result.name)
        verify { restaurantRepository.findById(1) }
    }
    
    @Test
    fun testGetRestaurantByIdNotFound() {
        every { restaurantRepository.findById(99) } returns Optional.empty()
        
        assertFailsWith<IllegalArgumentException> {
            lunchService.getRestaurantById(99)
        }
    }
    
    @Test
    fun testCreateRestaurant() {
        val newRestaurant = Restaurant(
            id = null,
            name = "Burger King",
            category = "Fast Food",
            menuUrl = "https://example.com/menu",
            icon = "burger-icon"
        )
        val savedRestaurant = newRestaurant.copy(id = 3)
        
        every { restaurantRepository.save(newRestaurant) } returns savedRestaurant
        
        val result = lunchService.createRestaurant(newRestaurant)
        
        assertEquals(3, result.id)
        assertEquals("Burger King", result.name)
        verify { restaurantRepository.save(newRestaurant) }
    }
    
    @Test
    fun testDeleteRestaurant() {
        every { restaurantRepository.findById(1) } returns Optional.of(testRestaurant)
        every { restaurantCandidateRepository.findByRestaurant(testRestaurant) } returns emptyList()
        every { restaurantCandidateRepository.deleteAll(emptyList()) } returns Unit
        every { lunchEventRepository.findByWinningRestaurantAndStatusIn(testRestaurant, any()) } returns emptyList()
        every { lunchEventRepository.findByWinningRestaurant(testRestaurant) } returns emptyList()
        every { lunchOrderRepository.findByEvent(any()) } returns emptyList()
        every { restaurantRepository.delete(testRestaurant) } returns Unit
        
        lunchService.deleteRestaurant(1)
        
        verify { restaurantRepository.delete(testRestaurant) }
    }

    @Test
    fun testDeleteRestaurantFailsWhenActiveEventExists() {
        every { restaurantRepository.findById(1) } returns Optional.of(testRestaurant)
        val activeEvent = testEvent.copy(status = LunchEventStatus.VOTING)
        val activeCandidate = testCandidate.copy(event = activeEvent)
        every { restaurantCandidateRepository.findByRestaurant(testRestaurant) } returns listOf(activeCandidate)
        every { lunchEventRepository.findByWinningRestaurantAndStatusIn(testRestaurant, any()) } returns emptyList()

        assertFailsWith<IllegalStateException> {
            lunchService.deleteRestaurant(1)
        }
    }

    @Test
    fun testGetArchivedLunchSummaries() {
        val archivedEvent = testEvent.copy(status = LunchEventStatus.ARCHIVED, winningRestaurant = testRestaurant)

        every { lunchEventRepository.findByStatus(LunchEventStatus.ARCHIVED) } returns listOf(archivedEvent)

        val result = lunchService.getArchivedLunchEvents()

        assertEquals(1, result.size)
        assertEquals(archivedEvent, result[0])
    }
        
    @Test
    fun testCreateEventSuccess() {
        every { restaurantRepository.findById(1) } returns Optional.of(testRestaurant)
        every { lunchEventRepository.save(any()) } returns testEvent
        every { restaurantCandidateRepository.save(any()) } returns testCandidate
        
        val result = lunchService.createEvent(testEvent, listOf(1))
        
        assertEquals(1, result.id)
        assertEquals(LunchEventStatus.VOTING, result.status)
        verify { lunchEventRepository.save(any()) }
        verify { restaurantCandidateRepository.save(any()) }
    }
    
    @Test
    fun testCreateEventWithInvalidDeadlines() {
        val invalidEvent = testEvent.copy(
            votingDeadline = Instant.now().plusSeconds(7200),
            orderDeadline = Instant.now().plusSeconds(3600) // Before voting deadline
        )
        
        assertFailsWith<IllegalArgumentException> {
            lunchService.createEvent(invalidEvent, listOf(1))
        }
    }
    
    @Test
    fun testGetEventByIdSuccess() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        
        val result = lunchService.getEventById(1)
        
        assertEquals(1, result.id)
        assertEquals(LunchEventStatus.VOTING, result.status)
    }
    
    @Test
    fun testGetEventByTokenSuccess() {
        val token = "test-token-123"
        every { lunchEventRepository.findByGuestToken(token) } returns testEvent
        
        val result = lunchService.getEventByGuestToken(token)
        
        assertEquals(1, result.id)
        verify { lunchEventRepository.findByGuestToken(token) }
    }
    
    @Test
    fun testGetEventByTokenNotFound() {
        every { lunchEventRepository.findByGuestToken("invalid-token") } returns null
        
        assertFailsWith<IllegalArgumentException> {
            lunchService.getEventByGuestToken("invalid-token")
        }
    }
    
    @Test
    fun testManuallyChangeStatus() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        val updatedEvent = testEvent.copy(status = LunchEventStatus.ORDERING)
        every { lunchEventRepository.save(any()) } returns updatedEvent
        
        val result = lunchService.manuallyChangeStatus(1, LunchEventStatus.ORDERING, testAdminUser)
        
        assertEquals(LunchEventStatus.ORDERING, result.status)
        verify { lunchEventRepository.save(any()) }
    }
    
    @Test
    fun testSetWinningRestaurant() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        every { restaurantRepository.findById(1) } returns Optional.of(testRestaurant)
        val updatedEvent = testEvent.copy(winningRestaurant = testRestaurant)
        every { lunchEventRepository.save(any()) } returns updatedEvent
        
        val result = lunchService.setWinningRestaurant(1, 1)
        
        assertEquals(testRestaurant.id, result.winningRestaurant?.id)
        verify { lunchEventRepository.save(any()) }
    }
        
    @Test
    fun testVoteSuccess() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        every { restaurantCandidateRepository.findById(1) } returns Optional.of(testCandidate)
        every { voteRepository.findByEventAndUser(testEvent, testUser) } returns null
        val vote = Vote(id = 1, event = testEvent, candidate = testCandidate, user = testUser)
        every { voteRepository.save(any()) } returns vote
        
        val result = lunchService.vote(1, 1, testUser)
        
        assertEquals(1, result.id)
        assertEquals(testUser.id, result.user.id)
        verify { voteRepository.save(any()) }
    }
    
    @Test
    fun testVoteNotDuringVotingStatus() {
        val closedEvent = testEvent.copy(status = LunchEventStatus.CLOSED)
        every { lunchEventRepository.findById(1) } returns Optional.of(closedEvent)
        
        assertFailsWith<IllegalStateException> {
            lunchService.vote(1, 1, testUser)
        }
    }
    
    @Test
    fun testVoteAfterVotingDeadline() {
        val expiredEvent = testEvent.copy(votingDeadline = Instant.now().minusSeconds(100))
        every { lunchEventRepository.findById(1) } returns Optional.of(expiredEvent)
        
        assertFailsWith<IllegalStateException> {
            lunchService.vote(1, 1, testUser)
        }
    }
    
    @Test
    fun testGetVoteCounts() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        every { restaurantCandidateRepository.findByEvent(testEvent) } returns listOf(testCandidate)
        every { voteRepository.findByCandidate(testCandidate) } returns listOf(
            Vote(id = 1, event = testEvent, candidate = testCandidate, user = testUser)
        )
        
        val result = lunchService.getVoteCounts(1)
        
        assertEquals(1, result[1])
    }
        
    @Test
    fun testCreateOrderSuccess() {
        val orderingEvent = testEvent.copy(status = LunchEventStatus.ORDERING)
        every { lunchEventRepository.findById(1) } returns Optional.of(orderingEvent)
        every { lunchOrderRepository.deleteByEventAndUser(orderingEvent, testUser) } returns Unit
        val order = LunchOrder(id = 1, event = orderingEvent, user = testUser, orderItem = "Pizza Salami")
        every { lunchOrderRepository.save(any()) } returns order
        
        val result = lunchService.createOrder(1, "Pizza Salami", testUser)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Salami", result.orderItem)
        verify { lunchOrderRepository.save(any()) }
    }
    
    @Test
    fun testCreateOrderNotDuringOrdering() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        
        assertFailsWith<IllegalStateException> {
            lunchService.createOrder(1, "Pizza", testUser)
        }
    }
    
    @Test
    fun testCreateOrderAfterDeadline() {
        val expiredEvent = testEvent.copy(
            status = LunchEventStatus.ORDERING,
            orderDeadline = Instant.now().minusSeconds(100)
        )
        every { lunchEventRepository.findById(1) } returns Optional.of(expiredEvent)
        
        assertFailsWith<IllegalStateException> {
            lunchService.createOrder(1, "Pizza", testUser)
        }
    }
    
    @Test
    fun testGetOrdersByEvent() {
        val order = LunchOrder(id = 1, event = testEvent, user = testUser, orderItem = "Pizza")
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        every { lunchOrderRepository.findByEvent(testEvent) } returns listOf(order)
        
        val result = lunchService.getOrdersByEvent(1)
        
        assertEquals(1, result.size)
        assertEquals("Pizza", result[0].orderItem)
    }
    
    @Test
    fun testDeleteUserOrder() {
        every { lunchEventRepository.findById(1) } returns Optional.of(testEvent)
        every { lunchOrderRepository.deleteByEventAndUser(testEvent, testUser) } returns Unit
        
        lunchService.deleteUserOrder(1, testUser)
        
        verify { lunchOrderRepository.deleteByEventAndUser(testEvent, testUser) }
    }
        
    @Test
    fun testTransitionVotingToOrdering() {
        val expiredVotingEvent = testEvent.copy(votingDeadline = Instant.now().minusSeconds(100))
        every { lunchEventRepository.findByStatusAndVotingDeadlineLessThan(LunchEventStatus.VOTING, any()) } returns listOf(expiredVotingEvent)
        every { restaurantCandidateRepository.findByEvent(expiredVotingEvent) } returns listOf(testCandidate)
        every { voteRepository.findByCandidate(testCandidate) } returns listOf(
            Vote(id = 1, event = expiredVotingEvent, candidate = testCandidate, user = testUser)
        )
        val updatedEvent = expiredVotingEvent.copy(status = LunchEventStatus.ORDERING, winningRestaurant = testRestaurant)
        every { lunchEventRepository.save(any()) } returns updatedEvent
        
        lunchService.transitionVotingToOrdering()
        
        verify { lunchEventRepository.save(any()) }
    }

    @Test
    fun testTransitionVotingToOrdering_tieBreaksByCandidateId() {
        val expiredVotingEvent = testEvent.copy(votingDeadline = Instant.now().minusSeconds(100))
        val restaurantA = testRestaurant.copy(id = 1, name = "A Pizza")
        val restaurantB = Restaurant(id = 2, name = "B Pizza", category = "Italian", menuUrl = "https://example.com/menu", icon = "pizza-icon")
        val candidateA = RestaurantCandidate(id = 10, event = expiredVotingEvent, restaurant = restaurantA)
        val candidateB = RestaurantCandidate(id = 20, event = expiredVotingEvent, restaurant = restaurantB)

        every { lunchEventRepository.findByStatusAndVotingDeadlineLessThan(LunchEventStatus.VOTING, any()) } returns listOf(expiredVotingEvent)
        every { restaurantCandidateRepository.findByEvent(expiredVotingEvent) } returns listOf(candidateB, candidateA)
        every { voteRepository.findByCandidate(candidateA) } returns listOf(Vote(id = 1, event = expiredVotingEvent, candidate = candidateA, user = testUser))
        every { voteRepository.findByCandidate(candidateB) } returns listOf(Vote(id = 2, event = expiredVotingEvent, candidate = candidateB, user = testUser))
        val savedEventSlot = slot<LunchEvent>()
        every { lunchEventRepository.save(capture(savedEventSlot)) } answers { firstArg() }

        lunchService.transitionVotingToOrdering()

        assertEquals(LunchEventStatus.ORDERING, savedEventSlot.captured.status)
        assertEquals(candidateA.restaurant.id, savedEventSlot.captured.winningRestaurant?.id)
    }
    
    @Test
    fun testTransitionOrderingToClosed() {
        val expiredOrderingEvent = testEvent.copy(
            status = LunchEventStatus.ORDERING,
            orderDeadline = Instant.now().minusSeconds(100),
            winningRestaurant = testRestaurant
        )
        every { lunchEventRepository.findByStatusAndOrderDeadlineLessThan(LunchEventStatus.ORDERING, any()) } returns listOf(expiredOrderingEvent)
        val updatedEvent = expiredOrderingEvent.copy(status = LunchEventStatus.CLOSED)
        every { lunchEventRepository.save(any()) } returns updatedEvent
        every { lunchOrderRepository.findByEvent(expiredOrderingEvent) } returns emptyList()
        
        lunchService.transitionOrderingToClosed()
        
        verify { lunchEventRepository.save(any()) }
    }
    
    @Test
    fun testArchiveOldEvents() {
        val oldEvent = testEvent.copy(date = LocalDate.now().minusDays(2))
        every { lunchEventRepository.findByStatusNotAndDateBefore(LunchEventStatus.ARCHIVED, any()) } returns listOf(oldEvent)
        val archivedEvent = oldEvent.copy(status = LunchEventStatus.ARCHIVED)
        every { lunchEventRepository.save(any()) } returns archivedEvent
        
        lunchService.archiveOldEvents()
        
        verify { lunchEventRepository.save(any()) }
    }
}
