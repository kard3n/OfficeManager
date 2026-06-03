package de.itestra.office_manager.mapper

import de.itestra.office_manager.db.reports.ReportCategoryRepository
import de.itestra.office_manager.db.reports.ReportItemRepository
import de.itestra.office_manager.dto.report.ReportCreateRequestDto
import de.itestra.office_manager.model.User
import de.itestra.office_manager.TestUtils
import de.itestra.office_manager.model.report.Report
import de.itestra.office_manager.model.report.ReportCategory
import de.itestra.office_manager.model.report.ReportStatus
import de.itestra.office_manager.model.report.ReportItem
import io.mockk.every
import io.mockk.mockk
import java.time.LocalDateTime
import java.util.*
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class ReportMapperTest {
    private lateinit var reportMapper: ReportMapper
    private lateinit var reportCategoryRepository: ReportCategoryRepository
    private lateinit var reportItemRepository: ReportItemRepository
    private lateinit var testUser: User
    private lateinit var testCategory: ReportCategory
    private lateinit var testItem: ReportItem

    @BeforeTest
    fun setup() {
        reportCategoryRepository = mockk()
        reportItemRepository = mockk()
        reportMapper = ReportMapper(reportCategoryRepository, reportItemRepository)

        testUser = TestUtils.generateRandomUser()

        testCategory = ReportCategory(
            id = 1,
            name = "Büromaterial"
        )

        testItem = ReportItem(
            id = 1,
            name = "Druckerpapier leer",
            category = testCategory
        )
    }

    @Test
    fun testToReport() {
        val requestDto = ReportCreateRequestDto(
            itemId = 1,
            description = "No printer paper"
        )

        every { reportItemRepository.findById(1) } returns Optional.of(testItem)

        val result = reportMapper.toReport(requestDto, testUser)

        assertEquals(testItem, result.item)
        assertEquals("No printer paper", result.description)
        assertEquals(testUser, result.createdBy)
        assertEquals(ReportStatus.OPEN, result.status)
    }

    @Test
    fun testToReportResponseDto() {
        val report = Report(
            id = 1,
            item = testItem,
            description = "No printer paper",
            status = ReportStatus.OPEN,
            createdBy = testUser,
            createdAt = LocalDateTime.now()
        )

        val result = reportMapper.toReportResponseDto(report)

        assertEquals(1, result.id)
        assertEquals(1L, result.itemId)
        assertEquals("No printer paper", result.description)
        assertEquals(testUser.id, result.createdBy)
        assertEquals(ReportStatus.OPEN, result.status)
    }

    @Test
    fun testToReportResponseDtoWithHandledBy() {
        val handler = TestUtils.generateRandomUser()

        val cleaningCategory = ReportCategory(
            id = 2,
            name = "Reinigungsmittel"
        )

        val cleaningItem = ReportItem(
            id = 2,
            name = "Toilettenpapier leer",
            category = cleaningCategory
        )

        val report = Report(
            id = 2,
            item = cleaningItem,
            description = "Need more supplies",
            status = ReportStatus.IN_PROGRESS,
            createdBy = testUser,
            handledBy = handler,
            createdAt = LocalDateTime.now()
        )

        val result = reportMapper.toReportResponseDto(report)

        assertEquals(2, result.id)
        assertEquals(2L, result.itemId)
        assertEquals(handler.id, result.handledBy)
        assertEquals(ReportStatus.IN_PROGRESS, result.status)
    }
}
