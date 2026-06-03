package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.lunch.*
import de.itestra.office_manager.mapper.LunchMapper
import de.itestra.office_manager.model.lunch.LunchEventStatus
import de.itestra.office_manager.service.LunchService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/lunch/events")
class LunchEventController(
    private val lunchService: LunchService,
    private val userService: UserService,
    private val lunchMapper: LunchMapper
) {
    
    @Operation(summary = "Get all active lunch events")
    @GetMapping
    fun getAllEvents(): List<LunchEventResponseDto> {
        return lunchService.getAllActiveEvents().map { event ->
            val candidates = lunchService.getCandidatesByEvent(event.id!!)
            val orders = lunchService.getOrdersByEvent(event.id!!)
            val voteCounts = lunchService.getVoteCounts(event.id!!)
            lunchMapper.toLunchEventResponseDto(event, candidates, orders, voteCounts)
        }
    }
    
    @Operation(summary = "Get a specific lunch event by id")
    @GetMapping("/{id}")
    fun getEvent(@PathVariable id: Long): LunchEventResponseDto {
        val event = lunchService.getEventById(id)
        val candidates = lunchService.getCandidatesByEvent(event.id!!)
        val orders = lunchService.getOrdersByEvent(event.id!!)
        val voteCounts = lunchService.getVoteCounts(event.id!!)
        return lunchMapper.toLunchEventResponseDto(event, candidates, orders, voteCounts)
    }
    
    @Operation(summary = "Create a new lunch event")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PostMapping
    fun createEvent(@Valid @RequestBody dto: LunchEventCreateRequestDto): LunchEventResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val event = lunchService.createEvent(lunchMapper.toLunchEvent(dto, user), dto.restaurantIds)
        val candidates = lunchService.getCandidatesByEvent(event.id!!)
        val voteCounts = lunchService.getVoteCounts(event.id!!)
        return lunchMapper.toLunchEventResponseDto(event, candidates, emptyList(), voteCounts)
    }
    
    @Operation(summary = "Vote for a restaurant candidate")
    @PostMapping("/{id}/vote")
    fun vote(@PathVariable id: Long, @Valid @RequestBody dto: VoteRequestDto): VoteResponseDto {
        val user = userService.getCurrentUserNotNullable()
        lunchService.vote(id, dto.candidateId, user)
        return VoteResponseDto("Vote registered successfully")
    }
    
    @Operation(summary = "Check if current user has voted for an event")
    @GetMapping("/{id}/has-voted")
    fun hasUserVoted(@PathVariable id: Long): HasVotedResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val existingVote = lunchService.getUserVoteForEvent(id, user)
        return HasVotedResponseDto(
            hasVoted = existingVote != null,
            candidateId = existingVote?.candidate?.id
        )
    }
    
    @Operation(summary = "Get voting results for an event")
    @GetMapping("/{id}/votes")
    fun getVoteResults(@PathVariable id: Long): Map<String, Int> {
        val voteCounts = lunchService.getVoteCounts(id)
        return voteCounts.mapKeys { it.key.toString() }
    }
    
    @Operation(summary = "Create a meal order")
    @PostMapping("/{id}/order")
    fun createOrder(@PathVariable id: Long, @Valid @RequestBody dto: LunchOrderCreateRequestDto): LunchOrderResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val order = lunchService.createOrder(id, dto.orderItem, user)
        return lunchMapper.toLunchOrderResponseDto(order)
    }
    
    @Operation(summary = "Get all orders for an event")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @GetMapping("/{id}/orders")
    fun getOrders(@PathVariable id: Long): List<LunchOrderResponseDto> {
        return lunchService.getOrdersByEvent(id).map(lunchMapper::toLunchOrderResponseDto)
    }

    @Operation(summary = "Get archived lunch summaries")
    @GetMapping("/archived")
    fun getArchivedLunchSummaries(): List<ArchivedLunchOrderResponseDto> {
        return lunchService.getArchivedLunchEvents().map { event ->
            val participantCount = lunchService.getOrdersByEvent(event.id!!).size
            lunchMapper.toArchivedLunchOrderResponseDto(event, participantCount)
        }
    }
    
    @Operation(summary = "Delete own order")
    @DeleteMapping("/{id}/order")
    fun deleteOwnOrder(@PathVariable id: Long) {
        val user = userService.getCurrentUserNotNullable()
        lunchService.deleteUserOrder(id, user)
    }
    
    @Operation(summary = "Delete an order by ID")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @DeleteMapping("/orders/{orderId}")
    fun deleteOrder(@PathVariable orderId: Long): LunchOrderResponseDto {
        val order = lunchService.deleteOrderById(orderId)
        return lunchMapper.toLunchOrderResponseDto(order)
    }
    
    /**
     * Changes the status of a lunch event manually.
     * @param id The ID of the lunch event.
     * @param status The new status for the lunch event.
     * @return The updated lunch event response DTO.
     */
    @Operation(summary = "Change event status manually")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PatchMapping("/{id}/status")
    fun changeStatus(@PathVariable id: Long, @RequestParam status: LunchEventStatus): LunchEventResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val event = lunchService.manuallyChangeStatus(id, status, user)
        val candidates = lunchService.getCandidatesByEvent(event.id!!)
        val orders = lunchService.getOrdersByEvent(event.id!!)
        val voteCounts = lunchService.getVoteCounts(event.id!!)
        return lunchMapper.toLunchEventResponseDto(event, candidates, orders, voteCounts)
    }
    
    /**
     * Sets the winning restaurant for a lunch event.
     * @param id The ID of the lunch event.
     * @param restaurantId The ID of the winning restaurant.
     * @return The updated lunch event response DTO.
     */
    @Operation(summary = "Set winning restaurant for an event")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PatchMapping("/{id}/winning-restaurant/{restaurantId}")
    fun setWinningRestaurant(@PathVariable id: Long, @PathVariable restaurantId: Long): LunchEventResponseDto {
        val event = lunchService.setWinningRestaurant(id, restaurantId)
        val candidates = lunchService.getCandidatesByEvent(event.id!!)
        val orders = lunchService.getOrdersByEvent(event.id!!)
        val voteCounts = lunchService.getVoteCounts(event.id!!)
        return lunchMapper.toLunchEventResponseDto(event, candidates, orders, voteCounts)
    }
    
    /**
     * Updates the notice for a lunch event.
     * @param id The ID of the lunch event.
     * @param notice The new notice text (can be empty).
     * @return The updated lunch event response DTO.
     */
    @Operation(summary = "Update event notice")
    @PreAuthorize("hasAnyRole('ADMIN', 'ROLE_LUNCH_RESPONSIBLE')")
    @PatchMapping("/{id}/notice")
    fun updateNotice(@PathVariable id: Long, @RequestBody notice: String?): LunchEventResponseDto {
        val event = lunchService.updateNotice(id, notice)
        val candidates = lunchService.getCandidatesByEvent(event.id!!)
        val orders = lunchService.getOrdersByEvent(event.id!!)
        val voteCounts = lunchService.getVoteCounts(event.id!!)
        return lunchMapper.toLunchEventResponseDto(event, candidates, orders, voteCounts)
    }
}