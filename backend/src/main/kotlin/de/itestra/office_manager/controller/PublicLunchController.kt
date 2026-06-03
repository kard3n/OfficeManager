package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.PublicLunchEventResponseDto
import de.itestra.office_manager.dto.lunch.PublicLunchOrderRequestDto
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.service.LunchService
import de.itestra.office_manager.service.PublicLunchService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*

/**
 * Controller to handle lunch-related requests for external users.
 */
@RestController
@RequestMapping("/public/lunch")
class PublicLunchController(
    private val publicLunchService: PublicLunchService,
    private val lunchService: LunchService,
    private val lunchMapper: LunchMapper
) {
    
    /**
     * Get lunch event details by guest token.
     * @param guestToken The guest token for the lunch event.
     * @return The public lunch event response DTO.
     */
    @Operation(summary = "Get lunch event details by guest token")
    @GetMapping("/{guestToken}")
    fun getEventByToken(@PathVariable guestToken: String): PublicLunchEventResponseDto {
        val event = lunchService.getEventByGuestToken(guestToken)
        val orders = lunchService.getOrdersByEvent(event.id!!)
        return lunchMapper.toPublicLunchEventResponseDto(event, orders.size)
    }
    
    /**
     * Create a meal order as an external guest.
     * @param guestToken The guest token for the lunch event.
     * @param dto The request DTO for creating the order.
     * @return A map containing the result message.
     */
    @Operation(summary = "Create a meal order as an external guest")
    @PostMapping("/{guestToken}/order")
    fun createGuestOrder(@PathVariable guestToken: String, @Valid @RequestBody dto: PublicLunchOrderRequestDto): Pair<String, String> {
        publicLunchService.createGuestOrder(guestToken, dto.guestName, dto.orderItem)
        return Pair("message", "Order created successfully")
    }
}