package de.itestra.office_manager.runners

import de.itestra.office_manager.service.MattermostService
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component

@Component
/**
 * Triggers the retry process periodically.
 */
class MattermostRetryScheduler(
    private val mattermostService: MattermostService
) {

    /**
     * Runs every 5 minutes.
     * Calls the service to process all currently queued messages.
     *
     * 300000 ms = 5 minutes.
     */
    @Scheduled(fixedDelay = 300000)
    fun triggerRetryParams() {
        mattermostService.processPendingRetries()
    }
}