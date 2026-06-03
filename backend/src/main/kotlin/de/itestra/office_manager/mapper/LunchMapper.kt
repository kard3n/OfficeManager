package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.lunch.*
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.*
import org.springframework.stereotype.Component

@Component
class LunchMapper {
    
    fun toRestaurant(dto: RestaurantCreateRequestDto): Restaurant {
        return Restaurant(
            id = null,
            name = dto.name,
            category = dto.category,
            menuUrl = dto.menuUrl,
            icon = dto.icon
        )
    }
    
    fun toRestaurantResponseDto(restaurant: Restaurant): RestaurantResponseDto {
        return RestaurantResponseDto(
            id = restaurant.id!!,
            name = restaurant.name,
            category = restaurant.category,
            menuUrl = restaurant.menuUrl,
            icon = restaurant.icon
        )
    }
    
    fun toLunchEvent(dto: LunchEventCreateRequestDto, user: User): LunchEvent {
        return LunchEvent(
            id = null,
            date = dto.date,
            votingDeadline = dto.votingDeadline,
            orderDeadline = dto.orderDeadline,
            status = LunchEventStatus.VOTING,
            notice = dto.notice,
            creator = user
        )
    }
    
    fun toLunchEventResponseDto(
        event: LunchEvent,
        candidates: List<RestaurantCandidate>,
        orders: List<LunchOrder> = emptyList(),
        voteCounts: Map<Long, Int> = emptyMap()
    ): LunchEventResponseDto {
        val candidateDtos = candidates.map { candidate ->
            RestaurantCandidateDto(
                id = candidate.id!!,
                restaurant = toRestaurantResponseDto(candidate.restaurant),
                voteCount = voteCounts[candidate.id] ?: 0
            )
        }
        
        return LunchEventResponseDto(
            id = event.id!!,
            date = event.date,
            votingDeadline = event.votingDeadline,
            orderDeadline = event.orderDeadline,
            status = event.status,
            winningRestaurant = event.winningRestaurant?.let { toRestaurantResponseDto(it) },
            guestToken = event.guestToken,
            notice = event.notice,
            creatorId = event.creator.id,
            candidates = candidateDtos,
            orders = orders.map { toLunchOrderResponseDto(it) }
        )
    }
    
    fun toLunchOrderResponseDto(order: LunchOrder): LunchOrderResponseDto {
        return LunchOrderResponseDto(
            id = order.id!!,
            userId = order.user?.id,
            guestName = order.guestName,
            orderItem = order.orderItem,
            createdAt = order.createdAt
        )
    }
    
    fun toLunchOrder(dto: LunchOrderCreateRequestDto, event: LunchEvent, user: User): LunchOrder {
        return LunchOrder(
            id = null,
            event = event,
            user = user,
            guestName = null,
            orderItem = dto.orderItem
        )
    }
    
    fun toLunchOrderGuest(dto: PublicLunchOrderRequestDto, event: LunchEvent): LunchOrder {
        return LunchOrder(
            id = null,
            event = event,
            user = null,
            guestName = dto.guestName,
            orderItem = dto.orderItem
        )
    }
    
    fun toPublicLunchEventResponseDto(event: LunchEvent, orderCount: Int): PublicLunchEventResponseDto {
        return PublicLunchEventResponseDto(
            id = event.id!!,
            date = event.date,
            orderDeadline = event.orderDeadline,
            status = event.status,
            winningRestaurant = toRestaurantResponseDto(event.winningRestaurant!!),
            currentOrders = orderCount
        )
    }

    fun toArchivedLunchOrderResponseDto(event: LunchEvent, participantCount: Int): ArchivedLunchOrderResponseDto {
        return ArchivedLunchOrderResponseDto(
            restaurantName = event.winningRestaurant?.name.orEmpty(),
            eventDate = event.date,
            participantCount = participantCount
        )
    }
}