package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.coffee.CleaningTaskResponseDto
import de.itestra.office_manager.dto.coffee.SwitchingRequestResponseDto
import de.itestra.office_manager.model.coffee_machine.CleaningTask
import de.itestra.office_manager.model.coffee_machine.SwitchingRequest
import org.springframework.stereotype.Component

@Component
class CoffeeMachineMapper {
    fun toCleaningTaskResponseDto(task: CleaningTask): CleaningTaskResponseDto {
        return CleaningTaskResponseDto(
            userId = task.user.id,
            date = task.date
        )
    }

    fun toSwitchingRequestResponseDto(request: SwitchingRequest): SwitchingRequestResponseDto {
        return SwitchingRequestResponseDto(
            offeredTask = toCleaningTaskResponseDto(request.offeredTask),
            requestedTask = toCleaningTaskResponseDto(request.requestedTask),
            id = request.id!!,
        )
    }
}