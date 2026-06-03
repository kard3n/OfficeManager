package de.itestra.office_manager.service

import de.itestra.office_manager.db.lunch.LunchEventRepository
import de.itestra.office_manager.db.lunch.LunchOrderRepository
import de.itestra.office_manager.model.lunch.LunchEvent
import de.itestra.office_manager.model.lunch.LunchEventStatus
import de.itestra.office_manager.model.lunch.LunchOrder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import org.slf4j.LoggerFactory

@Service
class PublicLunchService(
    private val lunchEventRepository: LunchEventRepository,
    private val lunchOrderRepository: LunchOrderRepository
) {

    private val logger = LoggerFactory.getLogger(this::class.java)

    fun getEventByToken(token: String): LunchEvent {
        val event = lunchEventRepository.findByGuestToken(token)
        if (event == null) {
            logger.info("Could not return event for token $token: not found.")
            throw IllegalArgumentException("Invalid guest token.")
        }


        if (event.status != LunchEventStatus.ORDERING) {
            logger.info("Ordering for event with token $token denied: ordering is not open yet.")
            throw IllegalStateException("Ordering is not open for this event.")
        }

        return event
    }

    @Transactional
    fun createGuestOrder(token: String, guestName: String, orderItem: String): LunchOrder {
        val event = lunchEventRepository.findByGuestToken(token)
        if (event == null) {
            logger.info("Could not create guest order for token $token: not found.")
            throw IllegalArgumentException("Invalid guest token.")
        }

        if (event.status != LunchEventStatus.ORDERING) {
            logger.info("Ordering for event with token $token denied: ordering is not open.")
            throw IllegalStateException("Ordering is not open for this event.")
        }

        if (Instant.now().isAfter(event.orderDeadline)) {
            logger.info("Ordering for event with token $token denied: deadline has passed.")
            throw IllegalStateException("Order deadline has passed.")
        }

        val order = LunchOrder(
            id = null,
            event = event,
            user = null,
            guestName = guestName,
            orderItem = orderItem
        )

        val savedOrder = lunchOrderRepository.save(order)
        logger.info("Guest order created for event ${event.id} by guest: $guestName.")

        return savedOrder
    }
}