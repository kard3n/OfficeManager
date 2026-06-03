package de.itestra.office_manager.runners

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.service.CoffeeMachineService
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import java.time.DayOfWeek
import java.time.LocalDate

@Component
/**
 * Responsible for executing scheduled tasks
 */
class ExecutionScheduler(
    private val coffeeService: CoffeeMachineService,
    private val configuration: OfficeManagerConfiguration
) {

    /**
     * Extends cleaning list at 1 AM every Monday
     */
    @Scheduled(cron = "0 0 1 * * MON", zone = "Europe/Berlin")
    fun generateWeeklyTasks() {

        val today = LocalDate.now()
        val targetWeekStart = today.plusWeeks(3)

        coffeeService.createTasks(
            startDate = targetWeekStart, endDate = targetWeekStart.plusDays(4),
            excludeDays = listOf(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY),
        )

        // Delete all tasks
        coffeeService.deleteTasksBefore(today.minusDays(configuration.coffeeTaskRetentionDays))
    }

}