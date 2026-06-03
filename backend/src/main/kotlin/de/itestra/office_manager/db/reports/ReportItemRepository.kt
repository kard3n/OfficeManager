package de.itestra.office_manager.db.reports

import de.itestra.office_manager.model.report.ReportItem
import org.springframework.data.jpa.repository.JpaRepository

/**
 * Repository interface for managing ReportItem entities.
 */
interface ReportItemRepository : JpaRepository<ReportItem, Long> {
    fun findByName(name: String): ReportItem?
    fun findByCategoryId(categoryId: Long): List<ReportItem>
}