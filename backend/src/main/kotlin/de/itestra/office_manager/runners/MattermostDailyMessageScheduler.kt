package de.itestra.office_manager.runners

import de.itestra.office_manager.service.MattermostDailyMessageService
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component

@Component
@ConditionalOnProperty(
    name = ["mattermost.enabled"],
    havingValue = "true",
    matchIfMissing = false
)
class MattermostDailyMessageScheduler (
    private val service: MattermostDailyMessageService
){
    @Scheduled(cron = "0 0 6 * * *")
    fun execute() {
        service.processDailyMessages()
    }
}