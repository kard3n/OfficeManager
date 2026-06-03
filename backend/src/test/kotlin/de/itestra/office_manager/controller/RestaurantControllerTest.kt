package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.RestaurantCreateRequestDto
import de.itestra.office_manager.dto.lunch.RestaurantResponseDto
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.model.lunch.Restaurant
import de.itestra.office_manager.service.LunchService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class RestaurantControllerTest {
    private lateinit var lunchService: LunchService
    private lateinit var lunchMapper: LunchMapper
    private lateinit var restaurantController: RestaurantController
    
    private lateinit var testRestaurant: Restaurant
    private lateinit var testRestaurant2: Restaurant
    
    @BeforeTest
    fun setup() {
        lunchService = mockk()
        lunchMapper = mockk()
        restaurantController = RestaurantController(lunchService, lunchMapper)
        
        testRestaurant = Restaurant(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu/",
            icon = "pizza-icon"
        )
        
        testRestaurant2 = Restaurant(
            id = 2,
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
    }
        
    @Test
    fun testGetAllRestaurants() {
        val restaurantDto1 = RestaurantResponseDto(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        val restaurantDto2 = RestaurantResponseDto(
            id = 2,
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
        
        every { lunchService.getAllRestaurants() } returns listOf(testRestaurant, testRestaurant2)
        every { lunchMapper.toRestaurantResponseDto(testRestaurant) } returns restaurantDto1
        every { lunchMapper.toRestaurantResponseDto(testRestaurant2) } returns restaurantDto2
        
        val result = restaurantController.getAllRestaurants()
        
        assertEquals(2, result.size)
        assertEquals("Pizza Paradiso", result[0].name)
        assertEquals("Sushi Heaven", result[1].name)
        verify { lunchService.getAllRestaurants() }
    }
    
    @Test
    fun testGetAllRestaurantsEmpty() {
        every { lunchService.getAllRestaurants() } returns emptyList()
        
        val result = restaurantController.getAllRestaurants()
        
        assertEquals(0, result.size)
        verify { lunchService.getAllRestaurants() }
    }
        
    @Test
    fun testCreateRestaurant() {
        val createDto = RestaurantCreateRequestDto(
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        val responseDto = RestaurantResponseDto(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu",
            icon = "pizza-icon"
        )
        
        every { lunchMapper.toRestaurant(createDto) } returns testRestaurant
        every { lunchService.createRestaurant(testRestaurant) } returns testRestaurant
        every { lunchMapper.toRestaurantResponseDto(testRestaurant) } returns responseDto
        
        val result = restaurantController.createRestaurant(createDto)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Paradiso", result.name)
        verify { lunchService.createRestaurant(testRestaurant) }
    }
    
    @Test
    fun testCreateRestaurantWithoutMenuUrl() {
        val createDto = RestaurantCreateRequestDto(
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
        val responseDto = RestaurantResponseDto(
            id = 2,
            name = "Sushi Heaven",
            category = "Asian",
            menuUrl = null,
            icon = "sushi-icon"
        )
        
        every { lunchMapper.toRestaurant(createDto) } returns testRestaurant2
        every { lunchService.createRestaurant(testRestaurant2) } returns testRestaurant2
        every { lunchMapper.toRestaurantResponseDto(testRestaurant2) } returns responseDto
        
        val result = restaurantController.createRestaurant(createDto)
        
        assertEquals(2, result.id)
        assertEquals(null, result.menuUrl)
        verify { lunchService.createRestaurant(testRestaurant2) }
    }
        
    @Test
    fun testUpdateRestaurant() {
        val updateDto = RestaurantCreateRequestDto(
            name = "Pizza Paradise Updated",
            category = "Italian",
            menuUrl = "https://example.com/menu-updated",
            icon = "pizza-icon-updated"
        )
        val updatedRestaurant = testRestaurant.copy(
            name = "Pizza Paradise Updated",
            menuUrl = "https://example.com/menu-updated",
            icon = "pizza-icon-updated"
        )
        val responseDto = RestaurantResponseDto(
            id = 1,
            name = "Pizza Paradise Updated",
            category = "Italian",
            menuUrl = "https://example.com/menu-updated",
            icon = "pizza-icon-updated"
        )
        
        every { lunchMapper.toRestaurant(updateDto) } returns updatedRestaurant
        every { lunchService.updateRestaurant(1, updatedRestaurant) } returns updatedRestaurant
        every { lunchMapper.toRestaurantResponseDto(updatedRestaurant) } returns responseDto
        
        val result = restaurantController.updateRestaurant(1, updateDto)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Paradise Updated", result.name)
        verify { lunchService.updateRestaurant(1, updatedRestaurant) }
    }
    
    @Test
    fun testUpdateRestaurantRemoveMenuUrl() {
        val updateDto = RestaurantCreateRequestDto(
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = null,
            icon = "pizza-icon"
        )
        val updatedRestaurant = testRestaurant.copy(menuUrl = null)
        val responseDto = RestaurantResponseDto(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = null,
            icon = "pizza-icon"
        )
        
        every { lunchMapper.toRestaurant(updateDto) } returns updatedRestaurant
        every { lunchService.updateRestaurant(1, updatedRestaurant) } returns updatedRestaurant
        every { lunchMapper.toRestaurantResponseDto(updatedRestaurant) } returns responseDto
        
        val result = restaurantController.updateRestaurant(1, updateDto)
        
        assertEquals(null, result.menuUrl)
        verify { lunchService.updateRestaurant(1, updatedRestaurant) }
    }
        
    @Test
    fun testDeleteRestaurant() {
        val deletedRestaurant = testRestaurant
        every { lunchService.deleteRestaurant(1) } returns deletedRestaurant
        every { lunchMapper.toRestaurantResponseDto(deletedRestaurant) } returns RestaurantResponseDto(
            id = 1,
            name = "Pizza Paradiso",
            category = "Italian",
            menuUrl = "https://example.com/menu/",
            icon = "pizza-icon"
        )
        
        val result = restaurantController.deleteRestaurant(1)
        
        assertEquals(1, result.id)
        assertEquals("Pizza Paradiso", result.name)
        verify { lunchService.deleteRestaurant(1) }
    }
    
    @Test
    fun testDeleteNonExistentRestaurant() {
        every { lunchService.deleteRestaurant(99) } throws IllegalArgumentException("Restaurant not found")
        
        try {
            restaurantController.deleteRestaurant(99)
        } catch (e: IllegalArgumentException) {
            assertEquals("Restaurant not found", e.message)
        }
        
        verify { lunchService.deleteRestaurant(99) }
    }
}
