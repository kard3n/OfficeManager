package de.itestra.office_manager.dto.report

import de.itestra.office_manager.model.report.ReportStatus
import java.time.LocalDateTime

data class ReportResponseDto(
    val id: Long,
    val itemId: Long,
    val description: String?,
    val status: ReportStatus,
    val createdBy: Long,
    val handledBy: Long?,
    val createdAt: LocalDateTime,
    val closedAt: LocalDateTime?
)
