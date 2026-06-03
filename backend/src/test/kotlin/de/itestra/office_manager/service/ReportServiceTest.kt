package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.reports.ReportCategoryRepository
import de.itestra.office_manager.db.reports.ReportItemRepository
import de.itestra.office_manager.db.reports.ReportRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportCategory
import de.itestra.office_manager.model.report.ReportStatus
import de.itestra.office_manager.model.report.ReportItem
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import java.time.LocalDateTime
import java.util.Optional
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class ReportServiceTest {
    private lateinit var reportRepository: ReportRepository
    private lateinit var reportCategoryRepository: ReportCategoryRepository
    private lateinit var reportItemRepository: ReportItemRepository
    private lateinit var reportService: ReportService
    private lateinit var userService: UserService
    private lateinit var mattermostService: MattermostService
    private lateinit var translationService: TranslationService
    private lateinit var officeManagerConfiguration: OfficeManagerConfiguration

    private lateinit var testUser: User
    private lateinit var testSuppliesResponsible: User
    private lateinit var testCategory: ReportCategory
    private lateinit var testItem: ReportItem
    private lateinit var testReport: Report

    @BeforeTest
    fun setup() {
        reportRepository = mockk()
        reportCategoryRepository = mockk()
        reportItemRepository = mockk()
        userService = mockk()
        mattermostService = mockk()
        translationService = mockk()
        officeManagerConfiguration = mockk()
        reportService = ReportService(reportRepository, reportCategoryRepository, reportItemRepository, userService, mattermostService, translationService, officeManagerConfiguration)

        testUser = User(
            id = 1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )

        testSuppliesResponsible = User(
            id = 2,
            username = "supplies_user",
            preferredUsername = "Supplies User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE)
        )

        testCategory = ReportCategory(
            id = 1,
            name = "Büromaterial"
        )

        testItem = ReportItem(
            id = 1,
            name = "Druckerpapier leer",
            category = testCategory
        )

        testReport = Report(
            id = 1,
            item = testItem,
            description = "No printer paper",
            status = ReportStatus.OPEN,
            createdBy = testUser,
            createdAt = LocalDateTime.now()
        )
    }

    @Test
    fun testCreateReport() {
        every { reportRepository.save(testReport) } returns testReport
        every { userService.getAllUsers() } returns listOf(testUser)

        val result = reportService.createReport(testReport)

        assertEquals(testReport.id, result.id)
        verify { reportRepository.save(testReport) }
    }

    @Test
    fun testGetAllReports() {
        every { reportRepository.findAll() } returns listOf(testReport)

        val result = reportService.getAllReports(null)

        assertEquals(1, result.size)
        assertEquals(testReport.id, result[0].id)
        verify { reportRepository.findAll() }
    }

    @Test
    fun testGetAllReportsByStatus() {
        every { reportRepository.findByStatus(ReportStatus.OPEN) } returns listOf(testReport)

        val result = reportService.getAllReports(ReportStatus.OPEN)

        assertEquals(1, result.size)
        assertEquals(ReportStatus.OPEN, result[0].status)
        verify { reportRepository.findByStatus(ReportStatus.OPEN) }
    }

    @Test
    fun testGetReportByIdSuccess() {
        every { reportRepository.findById(1) } returns Optional.of(testReport)

        val result = reportService.getReportById(1)

        assertEquals(testReport.id, result.id)
        verify { reportRepository.findById(1) }
    }

    @Test
    fun testGetReportByIdNotFound() {
        every { reportRepository.findById(99) } returns Optional.empty()

        assertFailsWith<IllegalArgumentException> {
            reportService.getReportById(99)
        }
    }

    @Test
    fun testGetLastClosedReports() {
        every { reportRepository.findTopByStatus(ReportStatus.CLOSED, any()) } returns listOf(testReport)

        val result = reportService.getLastClosedReports(5)

        assertEquals(1, result.size)
        verify { reportRepository.findTopByStatus(ReportStatus.CLOSED, any()) }
    }

    @Test
    fun testAssignReportSuccess() {
        val assignedReport = testReport.copy(
            status = ReportStatus.IN_PROGRESS,
            handledBy = testUser
        )

        every { reportRepository.findById(1) } returns Optional.of(testReport)
        every { reportRepository.save(any<Report>()) } returns assignedReport

        val result = reportService.assignReport(1, testUser)

        assertEquals(ReportStatus.IN_PROGRESS, result.status)
        assertEquals(testUser.id, result.handledBy?.id)
        verify { reportRepository.save(any<Report>()) }
    }

    @Test
    fun testAssignReportNotFound() {
        every { reportRepository.findById(99) } returns Optional.empty()

        assertFailsWith<IllegalArgumentException> {
            reportService.assignReport(99, testUser)
        }
    }

    @Test
    fun testAssignReportNotOpenStatus() {
        val inProgressReport = testReport.copy(
            status = ReportStatus.IN_PROGRESS
        )

        every { reportRepository.findById(1) } returns Optional.of(inProgressReport)

        assertFailsWith<IllegalStateException> {
            reportService.assignReport(1, testUser)
        }
    }

    @Test
    fun testResolveReportSuccess() {
        val inProgressReport = testReport.copy(
            status = ReportStatus.IN_PROGRESS,
            handledBy = testUser
        )
        val closedReport = inProgressReport.copy(
            status = ReportStatus.CLOSED,
            closedAt = LocalDateTime.now()
        )

        every { reportRepository.findById(1) } returns Optional.of(inProgressReport)
        every { reportRepository.save(any<Report>()) } returns closedReport

        val result = reportService.resolveReport(1, testUser)

        assertEquals(ReportStatus.CLOSED, result.status)
        verify { reportRepository.save(any<Report>()) }
    }

    @Test
    fun testResolveReportNotInProgress() {
        every { reportRepository.findById(1) } returns Optional.of(testReport)

        assertFailsWith<IllegalStateException> {
            reportService.resolveReport(1, testUser)
        }
    }

    @Test
    fun testResolveReportWrongUser() {
        val otherUser = testUser.copy(id = 99)
        val inProgressReport = testReport.copy(status = ReportStatus.IN_PROGRESS, handledBy = testUser)

        every { reportRepository.findById(1) } returns Optional.of(inProgressReport)

        assertFailsWith<IllegalStateException> {
            reportService.resolveReport(1, otherUser)
        }
    }

    @Test
    fun testDeleteReport() {
        every { reportRepository.findById(1) } returns Optional.of(testReport)
        every { reportRepository.delete(testReport) } returns Unit

        reportService.deleteReport(1)

        verify { reportRepository.delete(testReport) }
    }

    @Test
    fun testArchiveOldClosedReports() {
        val oldClosedReport = testReport.copy(
            status = ReportStatus.CLOSED,
            closedAt = LocalDateTime.now().minusMonths(2)
        )

        every { reportRepository.findByStatusAndClosedAtBefore(ReportStatus.CLOSED, any<LocalDateTime>()) } returns listOf(oldClosedReport)
        every { reportRepository.deleteAll(any<List<Report>>()) } returns Unit

        reportService.archiveOldClosedReports()

        verify { reportRepository.findByStatusAndClosedAtBefore(ReportStatus.CLOSED, any<LocalDateTime>()) }
        verify { reportRepository.deleteAll(any<List<Report>>()) }
    }

    @Test
    fun testArchiveOldClosedReportsEmpty() {
        every { reportRepository.findByStatusAndClosedAtBefore(ReportStatus.CLOSED, any<LocalDateTime>()) } returns emptyList()
        every { reportRepository.deleteAll(any<List<Report>>()) } returns Unit

        reportService.archiveOldClosedReports()

        verify { reportRepository.findByStatusAndClosedAtBefore(ReportStatus.CLOSED, any<LocalDateTime>()) }
        verify { reportRepository.deleteAll(any<List<Report>>()) }
    }


    @Test
    fun testGetCategories() {
        val category2 = ReportCategory(id = 2, name = "Anlagen")

        every { reportCategoryRepository.findAll() } returns listOf(testCategory, category2)

        val result = reportService.getCategories()

        assertEquals(2, result.size)
        assertEquals(testCategory, result[0])
        assertEquals(category2, result[1])
        verify { reportCategoryRepository.findAll() }
    }

    @Test
    fun testGetCategoriesEmpty() {
        every { reportCategoryRepository.findAll() } returns emptyList()

        val result = reportService.getCategories()

        assertEquals(0, result.size)
        verify { reportCategoryRepository.findAll() }
    }

    @Test
    fun testCreateCategory() {
        val newCategory = ReportCategory(id = 3, name = "Wartung")
        every { reportCategoryRepository.save(newCategory) } returns newCategory

        val result = reportService.createCategory(newCategory)

        assertEquals(newCategory.id, result.id)
        assertEquals("Wartung", result.name)
        verify { reportCategoryRepository.save(newCategory) }
    }

    @Test
    fun testUpdateCategory() {
        val updatedCategory = testCategory.copy(name = "Büromaterial aktualisiert")
        every { reportCategoryRepository.findById(1) } returns Optional.of(testCategory)
        every { reportCategoryRepository.save(any<ReportCategory>()) } returns updatedCategory

        val result = reportService.updateCategory(1, updatedCategory)

        assertEquals("Büromaterial aktualisiert", result.name)
        verify { reportCategoryRepository.save(any<ReportCategory>()) }
    }

    @Test
    fun testUpdateCategoryNotFound() {
        every { reportCategoryRepository.findById(99) } returns Optional.empty()

        assertFailsWith<RuntimeException> {
            reportService.updateCategory(99, testCategory)
        }
    }

    @Test
    fun testDeleteCategory() {
        every { reportCategoryRepository.deleteById(1) } returns Unit

        reportService.deleteCategory(1)

        verify { reportCategoryRepository.deleteById(1) }
    }

    @Test
    fun testGetAllItems() {
        val item2 = ReportItem(id = 2, name = "Toner leer", category = testCategory)
        every { reportItemRepository.findAll() } returns listOf(testItem, item2)

        val result = reportService.getAllItems()

        assertEquals(2, result.size)
        assertEquals(testItem.name, result[0].name)
        verify { reportItemRepository.findAll() }
    }

    @Test
    fun testGetAllItemsEmpty() {
        every { reportItemRepository.findAll() } returns emptyList()

        val result = reportService.getAllItems()

        assertEquals(0, result.size)
        verify { reportItemRepository.findAll() }
    }

    @Test
    fun testCreateItem() {
        val newItem = ReportItem(id = 3, name = "Kaffeemaschine defekt", category = testCategory)
        every { reportItemRepository.save(newItem) } returns newItem

        val result = reportService.createItem(newItem)

        assertEquals(newItem.id, result.id)
        assertEquals("Kaffeemaschine defekt", result.name)
        verify { reportItemRepository.save(newItem) }
    }

    @Test
    fun testUpdateItem() {
        val updatedItem = testItem.copy(name = "Druckerpapier leer (aktualisiert)")
        every { reportItemRepository.findById(1) } returns Optional.of(testItem)
        every { reportItemRepository.save(any<ReportItem>()) } returns updatedItem

        val result = reportService.updateItem(1, updatedItem)

        assertEquals("Druckerpapier leer (aktualisiert)", result.name)
        verify { reportItemRepository.save(any<ReportItem>()) }
    }

    @Test
    fun testUpdateItemNotFound() {
        every { reportItemRepository.findById(99) } returns Optional.empty()

        assertFailsWith<RuntimeException> {
            reportService.updateItem(99, testItem)
        }
    }

    @Test
    fun testDeleteItem() {
        every { reportItemRepository.deleteById(1) } returns Unit

        reportService.deleteItem(1)

        verify { reportItemRepository.deleteById(1) }
    }
}
