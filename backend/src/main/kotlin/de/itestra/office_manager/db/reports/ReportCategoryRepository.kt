package de.itestra.office_manager.db.reports

import de.itestra.office_manager.model.report.ReportCategory
import org.springframework.data.jpa.repository.JpaRepository

/**
 * Repository interface for managing ReportCategory entities.
 */
interface ReportCategoryRepository : JpaRepository<ReportCategory, Long> {
    fun findByName(name: String): ReportCategory?
}