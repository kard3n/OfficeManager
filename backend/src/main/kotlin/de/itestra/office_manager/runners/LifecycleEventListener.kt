package de.itestra.office_manager.runners

import de.itestra.office_manager.service.CoffeeMachineService
import org.springframework.boot.context.event.ApplicationReadyEvent
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component
import java.time.DayOfWeek
import java.time.LocalDate

@Component
class LifecycleEventListener(
    private val coffeeMachineService: CoffeeMachineService
) {

    // Generates for the next 4 weeks on application start
    @EventListener(ApplicationReadyEvent::class)
    fun onApplicationReady() {
        val today = LocalDate.now()
        coffeeMachineService.createTasks(
            startDate = today,
            endDate = today.plusWeeks(4),
            excludeDays = listOf(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY)
        )
    }
}