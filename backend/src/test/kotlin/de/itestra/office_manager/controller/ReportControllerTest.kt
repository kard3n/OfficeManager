package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.report.*
import de.itestra.office_manager.mapper.ReportMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportCategory
import de.itestra.office_manager.model.report.ReportItem
import de.itestra.office_manager.model.report.ReportStatus
import de.itestra.office_manager.service.ReportService
import de.itestra.office_manager.service.UserService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import java.time.LocalDateTime
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ReportControllerTest {
    private lateinit var reportService: ReportService
    private lateinit var userService: UserService
    private lateinit var reportMapper: ReportMapper
    private lateinit var reportController: ReportController
    private lateinit var testUser: User
    private lateinit var testSuppliesResponsible: User
    private lateinit var testCategory: ReportCategory
    private lateinit var testItem: ReportItem
    private lateinit var testReport: Report

    @BeforeTest
    fun setup() {
        reportService = mockk()
        userService = mockk()
        reportMapper = mockk()
        reportController = ReportController(reportService, userService, reportMapper)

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
            mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE)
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
    fun testGetReports() {
        val reportResponseDto = ReportResponseDto(
            id = 1,
            itemId = 1,
            description = "No printer paper",
            status = ReportStatus.OPEN,
            createdBy = testUser.id,
            handledBy = null,
            createdAt = LocalDateTime.now(),
            closedAt = null
        )

        every { reportService.getAllReports(null) } returns listOf(testReport)
        every { reportMapper.toReportResponseDto(testReport) } returns reportResponseDto

        val result = reportController.getReports(null)

        assertEquals(1, result.size)
        assertEquals(testUser.id, result[0].createdBy)
        verify { reportService.getAllReports(null) }
    }

    @Test
    fun testCreateReport() {
        val requestDto = ReportCreateRequestDto(
            itemId = 1,
            description = "No printer paper"
        )

        val responseDto = ReportResponseDto(
            id = 1,
            itemId = 1,
            description = "No printer paper",
            status = ReportStatus.OPEN,
            createdBy = testUser.id,
            handledBy = null,
            createdAt = LocalDateTime.now(),
            closedAt = null
        )

        every { userService.getCurrentUserNotNullable() } returns testUser
        every { reportMapper.toReport(requestDto, testUser) } returns testReport
        every { reportService.createReport(testReport) } returns testReport
        every { reportMapper.toReportResponseDto(testReport) } returns responseDto

        val result = reportController.createReport(requestDto)

        assertEquals(1, result.id)
        assertEquals(ReportStatus.OPEN, result.status)
        verify { reportService.createReport(testReport) }
    }

    @Test
    fun testAssignReport() {
        val responseDto = ReportResponseDto(
            id = 1,
            itemId = 1,
            description = "No printer paper",
            status = ReportStatus.IN_PROGRESS,
            createdBy = testUser.id,
            handledBy = testUser.id,
            createdAt = LocalDateTime.now(),
            closedAt = null
        )

        val assignedReport = testReport.copy(
            status = ReportStatus.IN_PROGRESS,
            handledBy = testUser
        )

        every { userService.getCurrentUserNotNullable() } returns testUser
        every { reportService.assignReport(1, testUser) } returns assignedReport
        every { reportMapper.toReportResponseDto(assignedReport) } returns responseDto

        val result = reportController.assignReport(1)

        assertEquals(ReportStatus.IN_PROGRESS, result.status)
        assertEquals(testUser.id, result.handledBy)
        verify { reportService.assignReport(1, testUser) }
    }

    @Test
    fun testResolveReport() {
        val responseDto = ReportResponseDto(
            id = 1,
            itemId = 1,
            description = "No printer paper",
            status = ReportStatus.CLOSED,
            createdBy = testUser.id,
            handledBy = testUser.id,
            createdAt = LocalDateTime.now(),
            closedAt = LocalDateTime.now()
        )

        val closedReport = testReport.copy(
            status = ReportStatus.CLOSED,
            closedAt = LocalDateTime.now()
        )

        every { userService.getCurrentUserNotNullable() } returns testUser
        every { reportService.resolveReport(1, testUser) } returns closedReport
        every { reportMapper.toReportResponseDto(closedReport) } returns responseDto

        val result = reportController.resolveReport(1)

        assertEquals(ReportStatus.CLOSED, result.status)
        verify { reportService.resolveReport(1, testUser) }
    }

    @Test
    fun testDeleteReportSuccess() {
        every { reportService.deleteReport(1) } returns Unit

        reportController.deleteReport(1)

        verify { reportService.deleteReport(1) }
    }

    @Test
    fun testGetReportsWithStatus() {
        val reportResponseDto = ReportResponseDto(
            id = 1,
            itemId = 1,
            description = "No printer paper",
            status = ReportStatus.OPEN,
            createdBy = testUser.id,
            handledBy = null,
            createdAt = LocalDateTime.now(),
            closedAt = null
        )

        every { reportService.getAllReports(ReportStatus.OPEN) } returns listOf(testReport)
        every { reportMapper.toReportResponseDto(testReport) } returns reportResponseDto

        val result = reportController.getReports(ReportStatus.OPEN)

        assertEquals(1, result.size)
        assertEquals(ReportStatus.OPEN, result[0].status)
        verify { reportService.getAllReports(ReportStatus.OPEN) }
    }

    @Test
    fun testGetCategories() {
        val category2 = ReportCategory(id = 2, name = "Anlagen")

        val responseDto1 = ReportCategoryResponseDto(id = 1, name = "Büromaterial", icon = null)
        val responseDto2 = ReportCategoryResponseDto(id = 2, name = "Anlagen", icon = null)

        every { reportService.getCategories() } returns listOf(testCategory, category2)
        every { reportMapper.toCategoryResponseDto(testCategory) } returns responseDto1
        every { reportMapper.toCategoryResponseDto(category2) } returns responseDto2

        val result = reportController.getCategories()

        assertEquals(2, result.size)
        verify { reportService.getCategories() }
    }

    @Test
    fun testCreateCategorySuccess() {
        val dto = ReportCategoryRequestDto(name = "Wartung")
        val newCategory = ReportCategory(id = 3, name = "Wartung")
        val responseDto = ReportCategoryResponseDto(id = 3, name = "Wartung", icon = null)

        every { reportMapper.toReportCategory(dto) } returns newCategory
        every { reportService.createCategory(newCategory) } returns newCategory
        every { reportMapper.toCategoryResponseDto(newCategory) } returns responseDto

        val result = reportController.createCategory(dto)

        assertEquals("Wartung", result.name)
        verify { reportService.createCategory(newCategory) }
    }

    @Test
    fun testUpdateCategorySuccess() {
        val dto = ReportCategoryRequestDto(name = "Büromaterial aktualisiert")
        val updatedCategory = testCategory.copy(name = "Büromaterial aktualisiert")
        val responseDto = ReportCategoryResponseDto(id = 1, name = "Büromaterial aktualisiert", icon = null)

        every { reportMapper.toReportCategory(dto) } returns updatedCategory
        every { reportService.updateCategory(1, updatedCategory) } returns updatedCategory
        every { reportMapper.toCategoryResponseDto(updatedCategory) } returns responseDto

        val result = reportController.updateCategory(1, dto)

        assertEquals("Büromaterial aktualisiert", result.name)
        verify { reportService.updateCategory(1, updatedCategory) }
    }

    @Test
    fun testDeleteCategorySuccess() {
        every { userService.getCurrentUserNotNullable() } returns testSuppliesResponsible
        every { reportService.deleteCategory(1) } returns Unit

        reportController.deleteCategory(1)

        verify { reportService.deleteCategory(1) }
    }

    @Test
    fun testGetAllItems() {
        val item2 = ReportItem(id = 2, name = "Toner leer", category = testCategory)
        val responseDto1 = ReportItemResponseDto(id = 1, name = "Druckerpapier leer", categoryId = 1)
        val responseDto2 = ReportItemResponseDto(id = 2, name = "Toner leer", categoryId = 1)

        every { reportService.getAllItems() } returns listOf(testItem, item2)
        every { reportMapper.toItemResponseDto(testItem) } returns responseDto1
        every { reportMapper.toItemResponseDto(item2) } returns responseDto2

        val result = reportController.getAllItems()

        assertEquals(2, result.size)
        verify { reportService.getAllItems() }
    }

    @Test
    fun testCreateItemSuccess() {
        val dto = ReportItemRequestDto(name = "Kaffeemaschine defekt", categoryId = 1)
        val newItem = ReportItem(id = 3, name = "Kaffeemaschine defekt", category = testCategory)
        val responseDto = ReportItemResponseDto(id = 3, name = "Kaffeemaschine defekt", categoryId = 1)

        every { reportMapper.toReportItem(dto) } returns newItem
        every { reportService.createItem(newItem) } returns newItem
        every { reportMapper.toItemResponseDto(newItem) } returns responseDto

        val result = reportController.createItem(dto)

        assertEquals("Kaffeemaschine defekt", result.name)
        verify { reportService.createItem(newItem) }
    }

    @Test
    fun testUpdateItemSuccess() {
        val dto = ReportItemRequestDto(name = "Druckerpapier leer (aktualisiert)", categoryId = 1)
        val updatedItem = testItem.copy(name = "Druckerpapier leer (aktualisiert)")
        val responseDto = ReportItemResponseDto(id = 1, name = "Druckerpapier leer (aktualisiert)", categoryId = 1)

        every { reportMapper.toReportItem(dto) } returns updatedItem
        every { reportService.updateItem(1, updatedItem) } returns updatedItem
        every { reportMapper.toItemResponseDto(updatedItem) } returns responseDto

        val result = reportController.updateItem(1, dto)

        assertEquals("Druckerpapier leer (aktualisiert)", result.name)
        verify { reportService.updateItem(1, updatedItem) }
    }

    @Test
    fun testDeleteItemSuccess() {
        every { userService.getCurrentUserNotNullable() } returns testSuppliesResponsible
        every { reportService.deleteItem(1) } returns Unit

        reportController.deleteItem(1)

        verify { reportService.deleteItem(1) }
    }
}
