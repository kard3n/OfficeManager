package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.PublicLunchEventResponseDto
import de.itestra.office_manager.dto.lunch.PublicLunchOrderRequestDto
import de.itestra.office_manager.dto.lunch.RestaurantResponseDto
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import de.itestra.office_manager.service.LunchService
import de.itestra.office_manager.service.PublicLunchService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import java.time.Instant
import java.time.LocalDate
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class PublicLunchControllerTest {
    private lateinit var publicLunchService: PublicLunchService
    private lateinit var lunchService: LunchService
    private lateinit var lunchMapper: LunchMapper
    private lateinit var publicLunchController: PublicLunchController
    
    private lateinit var testUser: User
    private lateinit var testRestaurant: Restaurant
    private lateinit var testEvent: LunchEvent
    
    @BeforeTest
    fun setup() {
        publicLunchService = mockk()
        lunchService = mockk()
        lunchMapper = mockk()
        publicLunchController = PublicLunchController(publicLunchService, lunchService, lunchMapper)
        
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
    fun testGetEventByToken() {
        val responseDto = PublicLunchEventResponseDto(
            id = 1,
            date = testEvent.date,
            orderDeadline = testEvent.orderDeadline,
            status = LunchEventStatus.ORDERING,
            winningRestaurant = RestaurantResponseDto(1, "Pizza Paradiso", "Italian", "https://example.com/menu", "pizza-icon"),
            currentOrders = 3
        )
        
        every { lunchService.getEventByGuestToken("test-token-123") } returns testEvent
        every { lunchService.getOrdersByEvent(testEvent.id!!) } returns listOf(
            LunchOrder(id = 1, event = testEvent, user = null, guestName = "John", orderItem = "Pizza"),
            LunchOrder(id = 2, event = testEvent, user = null, guestName = "Jane", orderItem = "Sushi"),
            LunchOrder(id = 3, event = testEvent, user = testUser, orderItem = "Burger")
        )
        every { lunchMapper.toPublicLunchEventResponseDto(testEvent, 3) } returns responseDto
        
        val result = publicLunchController.getEventByToken("test-token-123")
        
        assertEquals(1, result.id)
        assertEquals("Pizza Paradiso", result.winningRestaurant.name)
        assertEquals(3, result.currentOrders)
        verify { lunchService.getEventByGuestToken("test-token-123") }
    }
    
    @Test
    fun testGetEventByTokenInvalidToken() {
        every { lunchService.getEventByGuestToken("invalid-token") } throws IllegalArgumentException("Invalid guest token")
        
        try {
            publicLunchController.getEventByToken("invalid-token")
        } catch (e: IllegalArgumentException) {
            assertEquals("Invalid guest token", e.message)
        }
        
        verify { lunchService.getEventByGuestToken("invalid-token") }
    }
    
    @Test
    fun testGetEventByTokenEventNotInOrderingStatus() {
        every { lunchService.getEventByGuestToken("voting-token") } throws IllegalStateException("Ordering is not open for this event")
        
        try {
            publicLunchController.getEventByToken("voting-token")
        } catch (e: IllegalStateException) {
            assertEquals("Ordering is not open for this event", e.message)
        }
        
        verify { lunchService.getEventByGuestToken("voting-token") }
    }
        
    @Test
    fun testCreateGuestOrderSuccess() {
        val orderDto = PublicLunchOrderRequestDto(
            guestName = "John Smith",
            orderItem = "Pizza Salami, Nr 42"
        )
        
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = null,
            guestName = "John Smith",
            orderItem = "Pizza Salami, Nr 42"
        )
        
        every { publicLunchService.createGuestOrder("test-token-123", "John Smith", "Pizza Salami, Nr 42") } returns order
        
        val result = publicLunchController.createGuestOrder("test-token-123", orderDto)
        
        assertEquals("message", result.first)
        assertEquals("Order created successfully", result.second)
        verify { publicLunchService.createGuestOrder("test-token-123", "John Smith", "Pizza Salami, Nr 42") }
    }
    
    @Test
    fun testCreateGuestOrderWithEmptyName() {
        val orderDto = PublicLunchOrderRequestDto(
            guestName = "",
            orderItem = "Pizza"
        )
        
        // This would be caught by validation, but we test the service error handling
        every { publicLunchService.createGuestOrder("test-token-123", "", "Pizza") } throws IllegalArgumentException("Guest name cannot be empty")
        
        try {
            publicLunchController.createGuestOrder("test-token-123", orderDto)
        } catch (e: IllegalArgumentException) {
            assertEquals("Guest name cannot be empty", e.message)
        }
    }
    
    @Test
    fun testCreateGuestOrderWithEmptyOrderItem() {
        val orderDto = PublicLunchOrderRequestDto(
            guestName = "John",
            orderItem = ""
        )
        
        every { publicLunchService.createGuestOrder("test-token-123", "John", "") } throws IllegalArgumentException("Order item cannot be empty")
        
        try {
            publicLunchController.createGuestOrder("test-token-123", orderDto)
        } catch (e: IllegalArgumentException) {
            assertEquals("Order item cannot be empty", e.message)
        }
    }
    
    @Test
    fun testCreateGuestOrderInvalidToken() {
        val orderDto = PublicLunchOrderRequestDto(
            guestName = "Jane Doe",
            orderItem = "Sushi Platter"
        )
        
        every { publicLunchService.createGuestOrder("invalid-token", "Jane Doe", "Sushi Platter") } throws IllegalArgumentException("Invalid guest token")
        
        try {
            publicLunchController.createGuestOrder("invalid-token", orderDto)
        } catch (e: IllegalArgumentException) {
            assertEquals("Invalid guest token", e.message)
        }
        
        verify { publicLunchService.createGuestOrder("invalid-token", "Jane Doe", "Sushi Platter") }
    }
    
    @Test
    fun testCreateGuestOrderDeadlinePassed() {
        val orderDto = PublicLunchOrderRequestDto(
            guestName = "Bob Wilson",
            orderItem = "Burger"
        )
        
        every { publicLunchService.createGuestOrder("test-token-123", "Bob Wilson", "Burger") } throws IllegalStateException("Order deadline has passed")
        
        try {
            publicLunchController.createGuestOrder("test-token-123", orderDto)
        } catch (e: IllegalStateException) {
            assertEquals("Order deadline has passed", e.message)
        }
        
        verify { publicLunchService.createGuestOrder("test-token-123", "Bob Wilson", "Burger") }
    }
    
    @Test
    fun testCreateMultipleGuestOrders() {
        val orders = listOf(
            PublicLunchOrderRequestDto("Guest 1", "Pizza 1"),
            PublicLunchOrderRequestDto("Guest 2", "Pizza 2"),
            PublicLunchOrderRequestDto("Guest 3", "Sushi")
        )
        
        for (orderDto in orders) {
            every { publicLunchService.createGuestOrder("test-token-123", orderDto.guestName, orderDto.orderItem) } returns LunchOrder(
                id = null,
                event = testEvent,
                user = null,
                guestName = orderDto.guestName,
                orderItem = orderDto.orderItem
            )
        }
        
        for (orderDto in orders) {
            val result = publicLunchController.createGuestOrder("test-token-123", orderDto)
            assertEquals("Order created successfully", result.second)
        }
        
        for (orderDto in orders) {
            verify { publicLunchService.createGuestOrder("test-token-123", orderDto.guestName, orderDto.orderItem) }
        }
    }
}
