package de.itestra.office_manager.runners

import de.itestra.office_manager.service.LunchService
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import org.slf4j.LoggerFactory

/**
 * A scheduler for managing lunch events.
 */
@Component
class LunchScheduler(
    private val lunchService: LunchService
) {
    
    private val logger = LoggerFactory.getLogger(this::class.java)
    
    /**
     * Runs every minute to check and transition voting events to ordering
     */
    @Scheduled(fixedDelay = 60000)
    fun transitionVotingToOrdering() {
        try {
            lunchService.transitionVotingToOrdering()
        } catch (e: Exception) {
            logger.error("Error transitioning voting to ordering", e)
        }
    }
    
    /**
     * Runs every minute to check and transition ordering events to closed
     */
    @Scheduled(fixedDelay = 60000)
    fun transitionOrderingToClosed() {
        try {
            lunchService.transitionOrderingToClosed()
        } catch (e: Exception) {
            logger.error("Error transitioning ordering to closed", e)
        }
    }

    /**
     * Runs daily at midnight to archive old events
     */
    @Scheduled(cron = "0 0 0 * * *", zone = "Europe/Berlin")
    fun archiveOldEvents() {
        try {
            lunchService.archiveOldEvents()
            logger.info("Successfully archived old lunch events")
        } catch (e: Exception) {
            logger.error("Error archiving old events", e)
        }
    }
}