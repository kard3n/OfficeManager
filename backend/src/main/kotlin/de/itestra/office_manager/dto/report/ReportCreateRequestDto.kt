package de.itestra.office_manager.dto.report

data class ReportCreateRequestDto(
    val itemId: Long,
    val description: String? = null
)
