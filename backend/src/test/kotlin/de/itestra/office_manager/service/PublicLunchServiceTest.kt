package de.itestra.office_manager.service

import de.itestra.office_manager.db.lunch.LunchEventRepository
import de.itestra.office_manager.db.lunch.LunchOrderRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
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

class PublicLunchServiceTest {
    private lateinit var lunchEventRepository: LunchEventRepository
    private lateinit var lunchOrderRepository: LunchOrderRepository
    private lateinit var publicLunchService: PublicLunchService
    
    private lateinit var testUser: User
    private lateinit var testRestaurant: Restaurant
    private lateinit var testEvent: LunchEvent
    
    @BeforeTest
    fun setup() {
        lunchEventRepository = mockk()
        lunchOrderRepository = mockk()
        publicLunchService = PublicLunchService(lunchEventRepository, lunchOrderRepository)
        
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
            votingDeadline = Instant.now().minusSeconds(100),
            orderDeadline = Instant.now().plusSeconds(3600),
            status = LunchEventStatus.ORDERING,
            winningRestaurant = testRestaurant,
            creator = testUser,
            guestToken = "test-token-123"
        )
    }
        
    @Test
    fun testGetEventByTokenSuccess() {
        every { lunchEventRepository.findByGuestToken("test-token-123") } returns testEvent
        
        val result = publicLunchService.getEventByToken("test-token-123")
        
        assertEquals(1, result.id)
        assertEquals(LunchEventStatus.ORDERING, result.status)
        verify { lunchEventRepository.findByGuestToken("test-token-123") }
    }
    
    @Test
    fun testGetEventByTokenInvalidToken() {
        every { lunchEventRepository.findByGuestToken("invalid-token") } returns null
        
        assertFailsWith<IllegalArgumentException> {
            publicLunchService.getEventByToken("invalid-token")
        }
    }
    
    @Test
    fun testGetEventByTokenNotInOrderingStatus() {
        val votingEvent = testEvent.copy(status = LunchEventStatus.VOTING)
        every { lunchEventRepository.findByGuestToken("voting-token") } returns votingEvent
        
        assertFailsWith<IllegalStateException> {
            publicLunchService.getEventByToken("voting-token")
        }
    }
    
    @Test
    fun testGetEventByTokenEventClosed() {
        val closedEvent = testEvent.copy(status = LunchEventStatus.CLOSED)
        every { lunchEventRepository.findByGuestToken("closed-token") } returns closedEvent
        
        assertFailsWith<IllegalStateException> {
            publicLunchService.getEventByToken("closed-token")
        }
    }
        
    @Test
    fun testCreateGuestOrderSuccess() {
        every { lunchEventRepository.findByGuestToken("test-token-123") } returns testEvent
        val order = LunchOrder(
            id = null,
            event = testEvent,
            user = null,
            guestName = "John Smith",
            orderItem = "Pizza Salami, Nr 42"
        )
        val savedOrder = order.copy(id = 1)
        every { lunchOrderRepository.save(any()) } returns savedOrder
        
        val result = publicLunchService.createGuestOrder("test-token-123", "John Smith", "Pizza Salami, Nr 42")
        
        assertEquals(1, result.id)
        assertEquals("John Smith", result.guestName)
        assertEquals("Pizza Salami, Nr 42", result.orderItem)
        verify { lunchOrderRepository.save(any()) }
    }
    
    @Test
    fun testCreateGuestOrderInvalidToken() {
        every { lunchEventRepository.findByGuestToken("invalid-token") } returns null
        
        assertFailsWith<IllegalArgumentException> {
            publicLunchService.createGuestOrder("invalid-token", "Jane Doe", "Sushi")
        }
    }
    
    @Test
    fun testCreateGuestOrderEventNotInOrderingStatus() {
        val votingEvent = testEvent.copy(status = LunchEventStatus.VOTING)
        every { lunchEventRepository.findByGuestToken("voting-token") } returns votingEvent
        
        assertFailsWith<IllegalStateException> {
            publicLunchService.createGuestOrder("voting-token", "Bob Wilson", "Burger")
        }
    }
    
    @Test
    fun testCreateGuestOrderDeadlinePassed() {
        val expiredEvent = testEvent.copy(orderDeadline = Instant.now().minusSeconds(100))
        every { lunchEventRepository.findByGuestToken("expired-token") } returns expiredEvent
        
        assertFailsWith<IllegalStateException> {
            publicLunchService.createGuestOrder("expired-token", "Alice Brown", "Pasta")
        }
    }
    
    @Test
    fun testCreateGuestOrderVeryLongName() {
        val longName = "A".repeat(500)
        val order = LunchOrder(
            id = null,
            event = testEvent,
            user = null,
            guestName = longName,
            orderItem = "Pizza"
        )
        val savedOrder = order.copy(id = 2)
        
        every { lunchEventRepository.findByGuestToken("test-token-123") } returns testEvent
        every { lunchOrderRepository.save(any()) } returns savedOrder
        
        val result = publicLunchService.createGuestOrder("test-token-123", longName, "Pizza")
        
        assertEquals(2, result.id)
        assertEquals(longName, result.guestName)
        verify { lunchOrderRepository.save(any()) }
    }
    
    @Test
    fun testCreateGuestOrderWithSpecialCharacters() {
        every { lunchEventRepository.findByGuestToken("test-token-123") } returns testEvent
        val order = LunchOrder(
            id = null,
            event = testEvent,
            user = null,
            guestName = "Max Mustermann",
            orderItem = "Pizza & Pasta"
        )
        val savedOrder = order.copy(id = 3)
        every { lunchOrderRepository.save(any()) } returns savedOrder
        
        val result = publicLunchService.createGuestOrder("test-token-123", "Max Mustermann", "Pizza & Pasta")
        
        assertEquals(3, result.id)
        assertEquals("Max Mustermann", result.guestName)
        assertEquals("Pizza & Pasta", result.orderItem)
        verify { lunchOrderRepository.save(any()) }
    }
    
    @Test
    fun testCreateMultipleGuestOrdersForSameEvent() {
        every { lunchEventRepository.findByGuestToken("test-token-123") } returns testEvent
        
        val savedOrders = listOf(
            LunchOrder(id = 1, event = testEvent, user = null, guestName = "Guest 1", orderItem = "Pizza"),
            LunchOrder(id = 2, event = testEvent, user = null, guestName = "Guest 2", orderItem = "Sushi"),
            LunchOrder(id = 3, event = testEvent, user = null, guestName = "Guest 3", orderItem = "Burger")
        )
        
        var callCount = 0
        every { lunchOrderRepository.save(any()) } answers { savedOrders[callCount++] }
        
        for ((idx, order) in savedOrders.withIndex()) {
            val result = publicLunchService.createGuestOrder("test-token-123", order.guestName!!, order.orderItem)
            assertEquals(savedOrders[idx].id, result.id)
            assertEquals(savedOrders[idx].guestName, result.guestName)
        }
        
        verify(exactly = 3) { lunchOrderRepository.save(any()) }
    }
}
