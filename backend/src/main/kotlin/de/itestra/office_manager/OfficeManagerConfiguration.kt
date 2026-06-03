package de.itestra.office_manager

import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.context.annotation.Configuration
import org.springframework.scheduling.annotation.EnableScheduling
import org.springframework.validation.annotation.Validated

/**
 * Class for basic configuration of the OfficeManager backend
 */
@Validated
@Configuration
@EnableScheduling
@ConfigurationProperties(prefix = "office-manager")
data class OfficeManagerConfiguration(
    @Value("\${office-manager.frontend-url}") val frontendUrl: String,
    @Value("\${office-manager.num-parking-spaces:5}") val numParkingSpaces: Int,
    @Value("\${office-manager.coffee-task-retention:14}") val coffeeTaskRetentionDays: Long,
    @Value("\${office-manager.mmbaseurl}") val mmbaseurl: String,
    @Value("\${office-manager.mmbottoken}") val mmbottoken: String,
    @Value("\${office-manager.mmenabled}") val mmenabled: Boolean,
    @Value("\${MATTERMOST_GROUPCHANNEL:lorem}") val mmgroupchannel: String,
)