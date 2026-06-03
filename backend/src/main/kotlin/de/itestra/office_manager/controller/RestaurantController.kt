package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.RestaurantCreateRequestDto
import de.itestra.office_manager.dto.lunch.RestaurantResponseDto
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.service.LunchService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/restaurants")
class RestaurantController(
    private val lunchService: LunchService,
    private val lunchMapper: LunchMapper
) {
    
    @Operation(summary = "Get all restaurants")
    @GetMapping
    fun getAllRestaurants(): List<RestaurantResponseDto> {
        return lunchService.getAllRestaurants().map(lunchMapper::toRestaurantResponseDto)
    }
    
    @Operation(summary = "Create a new restaurant")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PostMapping
    fun createRestaurant(@Valid @RequestBody dto: RestaurantCreateRequestDto): RestaurantResponseDto {
        val restaurant = lunchService.createRestaurant(lunchMapper.toRestaurant(dto))
        return lunchMapper.toRestaurantResponseDto(restaurant)
    }
    
    @Operation(summary = "Update a restaurant")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PutMapping("/{id}")
    fun updateRestaurant(@PathVariable id: Long, @Valid @RequestBody dto: RestaurantCreateRequestDto): RestaurantResponseDto {
        val restaurant = lunchService.updateRestaurant(id, lunchMapper.toRestaurant(dto))
        return lunchMapper.toRestaurantResponseDto(restaurant)
    }
    
    @Operation(summary = "Delete a restaurant")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @DeleteMapping("/{id}")
    fun deleteRestaurant(@PathVariable id: Long): RestaurantResponseDto {
        val deletedRestaurant = lunchService.deleteRestaurant(id)
        return lunchMapper.toRestaurantResponseDto(deletedRestaurant)
    }
}