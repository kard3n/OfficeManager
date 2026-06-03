package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.lunch.*
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import java.time.Instant
import java.time.LocalDate
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class LunchMapperTest {
    private lateinit var lunchMapper: LunchMapper
    private lateinit var testUser: User
    private lateinit var testRestaurant: Restaurant
    private lateinit var testEvent: LunchEvent
    private lateinit var testCandidate: RestaurantCandidate
    
    @BeforeTest
    fun setup() {
        lunchMapper = LunchMapper()
        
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
            votingDeadline = Instant.now().plusSeconds(3600),
            orderDeadline = Instant.now().plusSeconds(7200),
            status = LunchEventStatus.VOTING,
            notice = "Test event notice",
            creator = testUser,
            guestToken = UUID.randomUUID().toString()
        )
        
        testCandidate = RestaurantCandidate(
            id = 1,
            event = testEvent,
            restaurant = testRestaurant
        )
    }
        
    @Test
    fun testToRestaurant() {
        val dto = RestaurantCreateRequestDto(
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        
        val restaurant = lunchMapper.toRestaurant(dto)
        
        assertEquals(null, restaurant.id)
        assertEquals("Pizza Paradiso", restaurant.name)
        assertEquals("Italian", restaurant.category)
        assertEquals("https://example.com/menu", restaurant.menuUrl)
        assertEquals("pizza-icon", restaurant.icon)
    }
    
    @Test
    fun testToRestaurantWithNullMenuUrl() {
        val dto = RestaurantCreateRequestDto(
            name = "Burger King",
            category = "Fast Food",
            menuUrl = null,
            icon = "burger-icon"
        )
        
        val restaurant = lunchMapper.toRestaurant(dto)
        
        assertEquals(null, restaurant.menuUrl)
        assertEquals("burger-icon", restaurant.icon)
    }
    
    @Test
    fun testToRestaurantResponseDto() {
        val restaurant = Restaurant(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        
        val dto = lunchMapper.toRestaurantResponseDto(restaurant)
        
        assertEquals(1, dto.id)
        assertEquals("Pizza Paradiso", dto.name)
        assertEquals("Italian", dto.category)
        assertEquals("https://example.com/menu", dto.menuUrl)
        assertEquals("pizza-icon", dto.icon)
    }
    
    @Test
    fun testToRestaurantResponseDtoWithNullMenuUrl() {
        val restaurant = Restaurant(
            id = 2,
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
        
        val dto = lunchMapper.toRestaurantResponseDto(restaurant)
        
        assertEquals(null, dto.menuUrl)
        assertEquals("sushi-icon", dto.icon)
    }
        
    @Test
    fun testToLunchEvent() {
        val dto = LunchEventCreateRequestDto(
            date = LocalDate.now().plusDays(5),
            votingDeadline = Instant.now().plusSeconds(3600),
            orderDeadline = Instant.now().plusSeconds(7200),
            notice = "Test notice",
            restaurantIds = listOf(1, 2)
        )
        
        val event = lunchMapper.toLunchEvent(dto, testUser)
        
        assertEquals(null, event.id)
        assertEquals(LocalDate.now().plusDays(5), event.date)
        assertEquals(LunchEventStatus.VOTING, event.status)
        assertEquals("Test notice", event.notice)
        assertEquals(testUser.id, event.creator.id)
        assertEquals(null, event.winningRestaurant)
    }
    
    @Test
    fun testToLunchEventResponseDto() {
        val candidates = listOf(testCandidate)
        val orders = emptyList<LunchOrder>()
        val voteCounts = mapOf(testCandidate.id!! to 0)
        
        val dto = lunchMapper.toLunchEventResponseDto(testEvent, candidates, orders, voteCounts)
        
        assertEquals(1, dto.id)
        assertEquals(LunchEventStatus.VOTING, dto.status)
        assertEquals(1, dto.candidates.size)
        assertEquals(0, dto.orders.size)
        assertEquals(testUser.id, dto.creatorId)
    }
    
    @Test
    fun testToLunchEventResponseDtoWithOrders() {
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = testUser,
            orderItem = "Pizza Salami"
        )
        val candidates = listOf(testCandidate)
        val orders = listOf(order)
        val voteCounts = mapOf(testCandidate.id!! to 0)
        
        val dto = lunchMapper.toLunchEventResponseDto(testEvent, candidates, orders, voteCounts)
        
        assertEquals(1, dto.orders.size)
        assertEquals("Pizza Salami", dto.orders[0].orderItem)
        assertEquals(testUser.id, dto.orders[0].userId)
    }
        
    @Test
    fun testToLunchOrderResponseDtoForInternalUser() {
        val order = LunchOrder(
            id = 1,
            event = testEvent,
            user = testUser,
            orderItem = "Pizza Salami",
            guestName = null
        )
        
        val dto = lunchMapper.toLunchOrderResponseDto(order)
        
        assertEquals(1, dto.id)
        assertEquals(testUser.id, dto.userId)
        assertEquals(null, dto.guestName)
        assertEquals("Pizza Salami", dto.orderItem)
    }
    
    @Test
    fun testToLunchOrderResponseDtoForGuest() {
        val order = LunchOrder(
            id = 2,
            event = testEvent,
            user = null,
            orderItem = "Sushi Platter",
            guestName = "John Smith"
        )
        
        val dto = lunchMapper.toLunchOrderResponseDto(order)
        
        assertEquals(2, dto.id)
        assertEquals(null, dto.userId)
        assertEquals("John Smith", dto.guestName)
        assertEquals("Sushi Platter", dto.orderItem)
    }
    
    @Test
    fun testToLunchOrderFromCreateDto() {
        val dto = LunchOrderCreateRequestDto(orderItem = "Pizza Salami")
        
        val order = lunchMapper.toLunchOrder(dto, testEvent, testUser)
        
        assertEquals(null, order.id)
        assertEquals(testEvent.id, order.event.id)
        assertEquals(testUser.id, order.user?.id)
        assertEquals("Pizza Salami", order.orderItem)
        assertEquals(null, order.guestName)
    }
    
    @Test
    fun testToLunchOrderGuest() {
        val dto = PublicLunchOrderRequestDto(
            guestName = "Jane Doe",
            orderItem = "Ramen"
        )
        
        val order = lunchMapper.toLunchOrderGuest(dto, testEvent)
        
        assertEquals(null, order.id)
        assertEquals(testEvent.id, order.event.id)
        assertEquals(null, order.user)
        assertEquals("Jane Doe", order.guestName)
        assertEquals("Ramen", order.orderItem)
    }
        
    @Test
    fun testToPublicLunchEventResponseDto() {
        val eventWithWinner = testEvent.copy(
            status = LunchEventStatus.ORDERING,
            winningRestaurant = testRestaurant
        )
        
        val dto = lunchMapper.toPublicLunchEventResponseDto(eventWithWinner, 5)
        
        assertEquals(eventWithWinner.id, dto.id)
        assertEquals(LunchEventStatus.ORDERING, dto.status)
        assertEquals(testRestaurant.name, dto.winningRestaurant.name)
        assertEquals(5, dto.currentOrders)
    }
}
