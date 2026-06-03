package de.itestra.office_manager.db.reports

import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportStatus
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDateTime

/**
 * Repository interface for managing Report entities.
 */
@Repository
interface ReportRepository : JpaRepository<Report, Long> {

    /**
    * Finds all reports with a specific status.
     */
    fun findByStatus(status: ReportStatus): List<Report>

    /**
     * Finds the top N reports with a specific status ordered by closedAt descending.
     */
    fun findTopByStatus(status: ReportStatus, pageable: Pageable): List<Report>

    /**
     * Finds all reports with a specific status closed before a given date
     * Used for archiving old closed reports (older than 1 month)
     */
    fun findByStatusAndClosedAtBefore(status: ReportStatus, closedAt: LocalDateTime): List<Report>
}