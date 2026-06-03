package de.itestra.office_manager.mapper

import de.itestra.office_manager.db.reports.ReportCategoryRepository
import de.itestra.office_manager.db.reports.ReportItemRepository
import de.itestra.office_manager.dto.report.*
import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportCategory
import de.itestra.office_manager.model.report.ReportItem
import de.itestra.office_manager.model.User
import org.springframework.stereotype.Component
import java.time.LocalDateTime

@Component
class ReportMapper(
    private val reportCategoryRepository: ReportCategoryRepository,
    private val reportItemRepository: ReportItemRepository
) {

    /** Maps a create request DTO to a Report entity */
    fun toReport(dto: ReportCreateRequestDto, createdBy: User): Report {
        val item = reportItemRepository.findById(dto.itemId).orElseThrow { IllegalArgumentException("Invalid item ID") }
        return Report(
            id = null,
            item = item,
            description = dto.description ?: "",
            createdBy = createdBy,
            createdAt = LocalDateTime.now(),
        )
    }

    /** Maps a Report entity to a response DTO. IDs are used instead of full objects for associated entities. */
    fun toReportResponseDto(report: Report): ReportResponseDto {
        return ReportResponseDto(
            id = report.id!!,
            itemId = report.item.id!!,
            description = report.description,
            status = report.status,
            createdBy = report.createdBy.id,
            handledBy = report.handledBy?.id,
            createdAt = report.createdAt,
            closedAt = report.closedAt
        )
    }

    /** Maps a ReportCategory entity to a response DTO */
    fun toCategoryResponseDto(category: ReportCategory): ReportCategoryResponseDto {
        return ReportCategoryResponseDto(
            id = category.id!!,
            name = category.name,
            icon = category.icon
        )
    }

    /** Maps a category request DTO to a ReportCategory entity */
    fun toReportCategory(dto: ReportCategoryRequestDto): ReportCategory {
        return ReportCategory(id = null, name = dto.name, icon = dto.icon)
    }

    /** Maps a ReportItem entity to a response DTO */
    fun toItemResponseDto(item: ReportItem): ReportItemResponseDto {
        return ReportItemResponseDto(
            id = item.id!!,
            name = item.name,
            categoryId = item.category.id!!
        )
    }

    /** Maps an item request DTO to a ReportItem entity, resolving the category by ID */
    fun toReportItem(dto: ReportItemRequestDto): ReportItem {
        val category = reportCategoryRepository.findById(dto.categoryId)
            .orElseThrow { IllegalArgumentException("Invalid category ID") }
        return ReportItem(id = null, name = dto.name, category = category)
    }
}
