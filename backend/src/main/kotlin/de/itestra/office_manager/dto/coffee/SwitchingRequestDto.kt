package de.itestra.office_manager.dto.coffee

import java.time.LocalDate

data class SwitchingRequestDto(
    val offeredDate: LocalDate,
    val requestedDate: LocalDate,
)