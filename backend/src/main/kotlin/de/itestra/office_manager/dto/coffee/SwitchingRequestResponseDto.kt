package de.itestra.office_manager.dto.coffee

data class SwitchingRequestResponseDto(
    val id: Long,
    val offeredTask: CleaningTaskResponseDto,
    val requestedTask: CleaningTaskResponseDto,
)