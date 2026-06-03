package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.coffee.CleaningTaskResponseDto
import de.itestra.office_manager.dto.coffee.SwitchingRequestDto
import de.itestra.office_manager.dto.coffee.SwitchingRequestResponseDto
import de.itestra.office_manager.mapper.CoffeeMachineMapper
import de.itestra.office_manager.service.CoffeeMachineService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.time.DayOfWeek
import java.time.LocalDate

@RestController
@RequestMapping("/coffee")
class CoffeeMachineController(
    val coffeeMachineService: CoffeeMachineService,
    val coffeeMachineMapper: CoffeeMachineMapper,
    val userService: UserService
) {
    @Operation(description = "Get all cleaning tasks in a date range.")
    @GetMapping("/tasks")
    fun getTasksInRange(
        @Valid @RequestParam startDate: LocalDate, @Valid @RequestParam endDate: LocalDate
    ): List<CleaningTaskResponseDto> {
        return coffeeMachineService.getCleaningTasksInRange(startDate, endDate)
            .map { it -> coffeeMachineMapper.toCleaningTaskResponseDto(it) }
    }

    @Operation(description = "Request switching tasks with another user. currentDate is the date the user currently has to clean, requestedDate is the one they want to switch to.")
    @PostMapping("/switch/request")
    fun requestSwitch(@Valid @RequestBody request: SwitchingRequestDto): SwitchingRequestResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val result = coffeeMachineService.createSwitchingRequest(
            offeredDate = request.offeredDate, requestedDate = request.requestedDate, requestingUser = user
        )
        return coffeeMachineMapper.toSwitchingRequestResponseDto(result.getOrThrow())
    }

    @Operation(description = "Accept a switching request by its ID")
    @PutMapping("/switch/accept")
    fun acceptRequest(@Valid @RequestParam id: Long): SwitchingRequestResponseDto {
        val user = userService.getCurrentUserNotNullable()
        return coffeeMachineMapper.toSwitchingRequestResponseDto(coffeeMachineService.acceptSwitchingRequest(id, user))
    }

    @Operation(description = "Reject a switching request by its ID")
    @DeleteMapping("/switch/reject")
    fun rejectRequest(@Valid @RequestParam id: Long): SwitchingRequestResponseDto {
        val user = userService.getCurrentUserNotNullable()
        return coffeeMachineMapper.toSwitchingRequestResponseDto(coffeeMachineService.rejectSwitchingRequest(id, user))
    }

    @Operation(description = "Get all switching requests of the user, both where he is requesting or requested")
    @PostMapping("/switch/all")
    fun getSwitchingRequests(): List<SwitchingRequestResponseDto> {
        val user = userService.getCurrentUserNotNullable()
        return coffeeMachineService.getSwitchingRequestsForUser(user)
            .map { it -> coffeeMachineMapper.toSwitchingRequestResponseDto(it) }
    }

    @Operation(description = "Recalculate cleaning tasks in a time range")
    @PutMapping("/recalculate")
    @PreAuthorize("hasAnyRole('ADMIN')")
    fun recalculateCleaningTasksInRange(@Valid @RequestParam startDate: LocalDate, @Valid @RequestParam endDate: LocalDate): List<CleaningTaskResponseDto> {
        this.coffeeMachineService.recalculateTasksBetween(startDate, endDate, listOf(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY))
        return coffeeMachineService.getCleaningTasksInRange(startDate, endDate)
            .map { it -> coffeeMachineMapper.toCleaningTaskResponseDto(it) }
    }

}