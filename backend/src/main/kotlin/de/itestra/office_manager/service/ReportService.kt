package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.reports.ReportCategoryRepository
import de.itestra.office_manager.db.reports.ReportItemRepository
import de.itestra.office_manager.db.reports.ReportRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportCategory
import de.itestra.office_manager.model.report.ReportItem
import de.itestra.office_manager.model.report.ReportStatus
import de.itestra.office_manager.model.User
import org.slf4j.LoggerFactory
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime


@Service
class ReportService(
    private val reportRepository: ReportRepository,
    private val reportCategoryRepository: ReportCategoryRepository,
    private val reportItemRepository: ReportItemRepository,
    private val userService: UserService,
    private val mattermostService: MattermostService,
    private val translationService: TranslationService,
    private val officeManagerConfiguration: OfficeManagerConfiguration
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    /**
     * Creates a new report
     * Anyone can create a report.
     * After creation, it is unassigned and has status OPEN
     */
    @Transactional
    fun createReport(report: Report): Report {
        val savedReport = reportRepository.save(report)

        userService.getAllUsers().filter { user -> user.roles.contains(Role.ROLE_REPORTS_RESPONSIBLE) }
            .forEach() { res ->
                try {
                    mattermostService.sendDirectMessage(
                        res,
                        translationService.translate(
                            "mattermost.report.create",
                            res,
                            officeManagerConfiguration.frontendUrl,
                            savedReport.item.name,
                        )
                    )
                } catch (e: Exception) {
                    logger.error("Failed to send Mattermost message:", e)
                }
            }

        return savedReport
    }

    /**
     * Returns all reports, optionally filtered by status
     */
    fun getAllReports(status: ReportStatus? = null): List<Report> {
        return status?.let { reportRepository.findByStatus(it) } ?: reportRepository.findAll()
    }

    /**
     * Returns a single report by ID, throws if not found
     */
    fun getReportById(id: Long): Report {
        return reportRepository.findById(id).orElseThrow { IllegalArgumentException("Report not found.") }
    }

    /**
     * Fetches all report categories as a flat list.
     * Items are fetched separately via getAllItems().
     */
    fun getCategories(): List<ReportCategory> {
        return reportCategoryRepository.findAll()
    }

    /**
     * Gets the last N closed reports
     * Reports closed more than 1 month ago are archived and deleted from the database
     */
    fun getLastClosedReports(amount: Int): List<Report> {
        val pageable = PageRequest.of(0, amount)
        return reportRepository.findTopByStatus(ReportStatus.CLOSED, pageable)
    }

    /**
     * Archives and deletes reports that have been closed for more than 1 month (called by scheduled task)
     */
    @Transactional
    fun archiveOldClosedReports() {
        val oneMonthAgo = LocalDateTime.now().minusMonths(1)
        val oldReports = reportRepository.findByStatusAndClosedAtBefore(ReportStatus.CLOSED, oneMonthAgo)
        reportRepository.deleteAll(oldReports)
    }

    /**
     * Assigns an open report to the given user
     * Only admins and reports responsible users can assign reports
     * Changes report status from OPEN to IN_PROGRESS
     */
    @Transactional
    fun assignReport(id: Long, user: User): Report {
        val report = getReportById(id)
        if (report.status != ReportStatus.OPEN) {
            throw IllegalStateException("Report must be in OPEN status to be assigned.")
        }
        report.status = ReportStatus.IN_PROGRESS
        report.handledBy = user
        return reportRepository.save(report)
    }

    /**
     * Resolves a report that is being handled
     * Only the user who took over the report can resolve it
     * Changes report status from IN_PROGRESS to CLOSED
     * Sets the closedAt timestamp to current time
     */
    @Transactional
    fun resolveReport(id: Long, user: User): Report {
        val report = getReportById(id)
        if (report.status != ReportStatus.IN_PROGRESS) {
            throw IllegalStateException("Report must be in IN_PROGRESS status to be resolved.")
        }
        if (report.handledBy?.id != user.id) {
            throw IllegalStateException("Only the user who took over the report can resolve it.")
        }
        report.status = ReportStatus.CLOSED
        report.closedAt = LocalDateTime.now()
        return reportRepository.save(report)
    }

    /**
     * Deletes a report from the system
     */
    @Transactional
    fun deleteReport(id: Long) {
        val report = getReportById(id)
        reportRepository.delete(report)
    }

    /**
     * Creates a new report category
     */
    @Transactional
    fun createCategory(category: ReportCategory): ReportCategory {
        return reportCategoryRepository.save(category)
    }

    /**
     * Updates an existing report category
     */
    @Transactional
    fun updateCategory(id: Long, category: ReportCategory): ReportCategory {
        val existing = reportCategoryRepository.findById(id).orElseThrow { IllegalArgumentException("Category not found") }
        existing.name = category.name
        existing.icon = category.icon
        return reportCategoryRepository.save(existing)
    }

    /**
     * Deletes a report category
     */
    @Transactional
    fun deleteCategory(id: Long) {
        reportCategoryRepository.deleteById(id)
    }

    /**
     * Fetches all report items as a flat list
     * Returns items without category information embedded
     */
    fun getAllItems(): List<ReportItem> {
        return reportItemRepository.findAll()
    }

    /**
     * Creates a new report item
     */
    @Transactional
    fun createItem(item: ReportItem): ReportItem {
        return reportItemRepository.save(item)
    }

    /**
     * Updates an existing report item
     */
    @Transactional
    fun updateItem(id: Long, item: ReportItem): ReportItem {
        val existing = reportItemRepository.findById(id).orElseThrow { IllegalArgumentException("Item not found") }
        existing.name = item.name
        existing.category = item.category
        return reportItemRepository.save(existing)
    }

    /**
     * Deletes a report item
     */
    @Transactional
    fun deleteItem(id: Long) {
        reportItemRepository.deleteById(id)
    }
}
