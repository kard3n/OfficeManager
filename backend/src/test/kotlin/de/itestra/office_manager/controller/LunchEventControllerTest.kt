package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.*
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import de.itestra.office_manager.service.LunchService
import de.itestra.office_manager.service.UserService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import java.time.Instant
import java.time.LocalDate
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class LunchEventControllerTest {
    private lateinit var lunchService: LunchService
    private lateinit var userService: UserService
    private lateinit var lunchMapper: LunchMapper
    private lateinit var lunchEventController: LunchEventController
    
    private lateinit var testUser: User
    private lateinit var testAdminUser: User
    private lateinit var testRestaurant: Restaurant
    private lateinit var testEvent: LunchEvent
    private lateinit var testCandidate: RestaurantCandidate
    
    @BeforeTest
    fun setup() {
        lunchService = mockk()
        userService = mockk()
        lunchMapper = mockk()
        lunchEventController = LunchEventController(lunchService, userService, lunchMapper)
        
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
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        
        testEvent = LunchEvent(
            id = 1,
            date = LocalDate.now().plusDays(5),
            votingDeadline = Instant.now().plusSeconds(3600),
            orderDeadline = Instant.now().plusSeconds(7200),
            status = LunchEventStatus.VOTING,
            notice = "",
            creator = testAdminUser,
            guestToken = UUID.randomUUID().toString()
        )
        
        testCandidate = RestaurantCandidate(
            id = 1,
            event = testEvent,
            restaurant = testRestaurant
        )
        
        every { userService.getCurrentUserNotNullable() } returns testUser
    }
        
    @Test
    fun testGetAllEvents() {
        val responseDto = LunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            votingDeadline = testEvent.votingDeadline,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.VOTING,
            winningRestaurant = null,
            guestToken = testEvent.guestToken,
            notice = testEvent.notice,
            creatorId = testAdminUser.id,
            candidates = emptyList()
        )
        
        every { lunchService.getAllActiveEvents() } returns listOf(testEvent)
        every { lunchService.getCandidatesByEvent(testEvent.id!!) } returns listOf(testCandidate)
        every { lunchService.getOrdersByEvent(testEvent.id!!) } returns emptyList()
        every { lunchService.getVoteCounts(testEvent.id!!) } returns mapOf(testCandidate.id!! to 2)
        every { lunchMapper.toLunchEventResponseDto(testEvent, listOf(testCandidate), emptyList(), mapOf(testCandidate.id!! to 2)) } returns responseDto
        
        val result = lunchEventController.getAllEvents()
        
        assertEquals(1, result.size)
        assertEquals(1, result[0].id)
        assertEquals(LunchEventStatus.VOTING, result[0].status)
        verify { lunchService.getAllActiveEvents() }
    }
    
    @Test
    fun testGetEvent() {
        val responseDto = LunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            votingDeadline = testEvent.votingDeadline,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.VOTING,
            winningRestaurant = null,
            guestToken = testEvent.guestToken,
            notice = testEvent.notice,
            creatorId = testAdminUser.id,
            candidates = emptyList()
        )
        
        every { lunchService.getEventById(1) } returns testEvent
        every { lunchService.getCandidatesByEvent(testEvent.id!!) } returns listOf(testCandidate)
        every { lunchService.getOrdersByEvent(testEvent.id!!) } returns emptyList()
        every { lunchService.getVoteCounts(testEvent.id!!) } returns mapOf(testCandidate.id!! to 2)
        every { lunchMapper.toLunchEventResponseDto(testEvent, listOf(testCandidate), emptyList(), mapOf(testCandidate.id!! to 2)) } returns responseDto
        
        val result = lunchEventController.getEvent(1)
        
        assertEquals(1, result.id)
        verify { lunchService.getEventById(1) }
    }
        
    @Test
    fun testCreateEvent() {
        val createDto = LunchEventCreateRequestDto(
            date = LocalDate.now().plusDays(5),
            votingDeadline = Instant.now().plusSeconds(3600),
            orderDeadline = Instant.now().plusSeconds(7200),
            notice = "",
            restaurantIds = listOf(1)
        )
        
        val responseDto = LunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            votingDeadline = testEvent.votingDeadline,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.VOTING,
            winningRestaurant = null,
            guestToken = testEvent.guestToken,
            notice = testEvent.notice,
            creatorId = testAdminUser.id,
            candidates = listOf(
                RestaurantCandidateDto(1, RestaurantResponseDto(1, "Pizza Paradiso", "Italian", "https://example.com/menu", "pizza-icon"), 0)
            )
        )
        
        every { lunchMapper.toLunchEvent(createDto, testUser) } returns testEvent
        every { lunchService.createEvent(testEvent, listOf(1)) } returns testEvent
        every { lunchService.getCandidatesByEvent(testEvent.id!!) } returns listOf(testCandidate)
        every { lunchService.getVoteCounts(testEvent.id!!) } returns mapOf(testCandidate.id!! to 0)
        every { lunchMapper.toLunchEventResponseDto(testEvent, any(), emptyList(), any()) } returns responseDto
        
        val result = lunchEventController.createEvent(createDto)
        
        assertEquals(1, result.id)
        assertEquals(LunchEventStatus.VOTING, result.status)
        verify { lunchService.createEvent(testEvent, listOf(1)) }
    }
        
    @Test
    fun testVote() {
        val voteDto = VoteRequestDto(candidateId = 1)
        val vote = Vote(id = 1, event = testEvent, candidate = testCandidate, user = testUser)
        
        every { lunchService.vote(1, 1, testUser) } returns vote
        
        val result = lunchEventController.vote(1, voteDto)
        
        assertEquals("Vote registered successfully", result.message)
        verify { lunchService.vote(1, 1, testUser) }
    }
    
    @Test
    fun testGetVoteResults() {
        every { lunchService.getVoteCounts(1) } returns mapOf(1L to 5, 2L to 3)
        
        val result = lunchEventController.getVoteResults(1)
        
        assertEquals(2, result.size)
        assertEquals(5, result["1"])
        assertEquals(3, result["2"])
        verify { lunchService.getVoteCounts(1) }
    }
        
    @Test
    fun testCreateOrder() {
        val orderDto = LunchOrderCreateRequestDto(orderItem = "Pizza Salami")
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = testUser,
            orderItem = "Pizza Salami"
        )
        val responseDto = LunchOrderResponseDto(
            id = 1,
            userId = testUser.id,
            guestName = null,
            orderItem = "Pizza Salami",
            createdAt = order.createdAt
        )
        
        every { lunchService.createOrder(1, "Pizza Salami", testUser) } returns order
        every { lunchMapper.toLunchOrderResponseDto(order) } returns responseDto
        
        val result = lunchEventController.createOrder(1, orderDto)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Salami", result.orderItem)
        verify { lunchService.createOrder(1, "Pizza Salami", testUser) }
    }
    
    @Test
    fun testGetOrders() {
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = testUser,
            orderItem = "Pizza Salami"
        )
        val responseDto = LunchOrderResponseDto(
            id = 1,
            userId = testUser.id,
            guestName = null,
            orderItem = "Pizza Salami",
            createdAt = order.createdAt
        )
        
        every { lunchService.getOrdersByEvent(1) } returns listOf(order)
        every { lunchMapper.toLunchOrderResponseDto(order) } returns responseDto
        
        val result = lunchEventController.getOrders(1)
        
        assertEquals(1, result.size)
        assertEquals("Pizza Salami", result[0].orderItem)
        verify { lunchService.getOrdersByEvent(1) }
    }
    
    @Test
    fun testDeleteOwnOrder() {
        every { lunchService.deleteUserOrder(1, testUser) } returns Unit
        
        lunchEventController.deleteOwnOrder(1)
        
        verify { lunchService.deleteUserOrder(1, testUser) }
    }
    
    @Test
    fun testDeleteOrder() {
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = testUser,
            orderItem = "Pizza Salami"
        )
        val responseDto = LunchOrderResponseDto(
            id = 1,
            userId = testUser.id,
            guestName = null,
            orderItem = "Pizza Salami",
            createdAt = order.createdAt
        )
        
        every { lunchService.deleteOrderById(1) } returns order
        every { lunchMapper.toLunchOrderResponseDto(order) } returns responseDto
        
        val result = lunchEventController.deleteOrder(1)
        
        assertEquals(1, result.id)
        verify { lunchService.deleteOrderById(1) }
    }
        
    @Test
    fun testChangeStatus() {
        val updatedEvent = testEvent.copy(status = LunchEventStatus.ORDERING)
        val responseDto = LunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            votingDeadline = testEvent.votingDeadline,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.ORDERING,
            winningRestaurant = null,
            guestToken = testEvent.guestToken,
            notice = testEvent.notice,
            creatorId = testAdminUser.id,
            candidates = emptyList()
        )
        
        every { lunchService.manuallyChangeStatus(1, LunchEventStatus.ORDERING, testUser) } returns updatedEvent
        every { lunchService.getCandidatesByEvent(updatedEvent.id!!) } returns listOf(testCandidate)
        every { lunchService.getOrdersByEvent(updatedEvent.id!!) } returns emptyList()
        every { lunchService.getVoteCounts(updatedEvent.id!!) } returns mapOf(testCandidate.id!! to 1)
        every { lunchMapper.toLunchEventResponseDto(updatedEvent, listOf(testCandidate), emptyList(), mapOf(testCandidate.id!! to 1)) } returns responseDto
        
        val result = lunchEventController.changeStatus(1, LunchEventStatus.ORDERING)
        
        assertEquals(LunchEventStatus.ORDERING, result.status)
        verify { lunchService.manuallyChangeStatus(1, LunchEventStatus.ORDERING, testUser) }
    }
    
    @Test
    fun testSetWinningRestaurant() {
        val updatedEvent = testEvent.copy(
            status = LunchEventStatus.ORDERING,
            winningRestaurant = testRestaurant
        )
        val responseDto = LunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            votingDeadline = testEvent.votingDeadline,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.ORDERING,
            winningRestaurant = RestaurantResponseDto(1, "Pizza Paradiso", "Italian", "https://example.com/menu", "pizza-icon"),
            guestToken = testEvent.guestToken,
            notice = testEvent.notice,
            creatorId = testAdminUser.id,
            candidates = emptyList()
        )
        
        every { lunchService.setWinningRestaurant(1, 1) } returns updatedEvent
        every { lunchService.getCandidatesByEvent(updatedEvent.id!!) } returns listOf(testCandidate)
        every { lunchService.getOrdersByEvent(updatedEvent.id!!) } returns emptyList()
        every { lunchService.getVoteCounts(updatedEvent.id!!) } returns mapOf(testCandidate.id!! to 3)
        every { lunchMapper.toLunchEventResponseDto(updatedEvent, listOf(testCandidate), emptyList(), mapOf(testCandidate.id!! to 3)) } returns responseDto
        
        val result = lunchEventController.setWinningRestaurant(1, 1)
        
        assertEquals("Pizza Paradiso", result.winningRestaurant?.name)
        verify { lunchService.setWinningRestaurant(1, 1) }
    }
}
