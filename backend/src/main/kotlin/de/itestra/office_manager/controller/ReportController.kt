package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.report.*
import de.itestra.office_manager.mapper.ReportMapper
import de.itestra.office_manager.model.report.ReportStatus
import de.itestra.office_manager.service.ReportService
import de.itestra.office_manager.service.UserService

import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/reports")
class ReportController(
    private val reportService: ReportService,
    private val userService: UserService,
    private val reportMapper: ReportMapper
) {

    @Operation(summary = "Get all reports (optionally filtered by status)")
    @GetMapping
    fun getReports(@RequestParam status: ReportStatus?): List<ReportResponseDto> {
        return reportService.getAllReports(status).map(reportMapper::toReportResponseDto)
    }

    /**
     * Creates a new report.
     * Anyone can create a report.
     */
    @Operation(summary = "Create a new report")
    @PostMapping
    fun createReport(@Valid @RequestBody dto: ReportCreateRequestDto): ReportResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val report = reportService.createReport(reportMapper.toReport(dto, user))
        return reportMapper.toReportResponseDto(report)
    }

    /**
     * Assigns an open report to the current user.
     */
    @Operation(summary = "Assign a report to the current user")
    @PatchMapping("/{id}/assign")
    fun assignReport(@PathVariable id: Long): ReportResponseDto {
        val user = userService.getCurrentUserNotNullable()
        return reportMapper.toReportResponseDto(reportService.assignReport(id, user))
    }

    /**
     * Resolves a report that is currently in progress.
     * You can only resolve reports that are assigned to you.
     */
    @Operation(summary = "Resolve a report")
    @PatchMapping("/{id}/resolve")
    fun resolveReport(@PathVariable id: Long): ReportResponseDto {
        val user = userService.getCurrentUserNotNullable()
        return reportMapper.toReportResponseDto(reportService.resolveReport(id, user))
    }

    /**
     * Deletes a report.
     * Only admins and reports responsible users can delete reports.
     */
    @Operation(summary = "Delete a report")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @DeleteMapping("/{id}")
    fun deleteReport(@PathVariable id: Long) {
        reportService.deleteReport(id)
    }

    @Operation(summary = "Get all report categories")
    @GetMapping("/categories")
    fun getCategories(): List<ReportCategoryResponseDto> {
        return reportService.getCategories().map(reportMapper::toCategoryResponseDto)
    }

    /**
     * Creates a new report category.
     * Only admins and reports responsible users can create categories.
     */
    @Operation(summary = "Create a new report category")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @PostMapping("/categories")
    fun createCategory(@Valid @RequestBody dto: ReportCategoryRequestDto): ReportCategoryResponseDto {
        return reportMapper.toCategoryResponseDto(reportService.createCategory(reportMapper.toReportCategory(dto)))
    }

    /**
     * Updates an existing report category.
     * Only admins and reports responsible users can update categories.
     */
    @Operation(summary = "Update a report category")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @PutMapping("/categories/{id}")
    fun updateCategory(@PathVariable id: Long, @Valid @RequestBody dto: ReportCategoryRequestDto): ReportCategoryResponseDto {
        return reportMapper.toCategoryResponseDto(reportService.updateCategory(id, reportMapper.toReportCategory(dto)))
    }

    /**
     * Deletes a report category.
     * Only admins and reports responsible users can delete categories.
     */
    @Operation(summary = "Delete a report category")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @DeleteMapping("/categories/{id}")
    fun deleteCategory(@PathVariable id: Long) {
        reportService.deleteCategory(id)
    }

    @Operation(summary = "Get all report items as flat list (without category grouping)")
    @GetMapping("/items/all")
    fun getAllItems(): List<ReportItemResponseDto> {
        return reportService.getAllItems().map(reportMapper::toItemResponseDto)
    }

    /**
     * Creates a new report item.
     * Only admins and reports responsible users can create items.
     */
    @Operation(summary = "Create a new report item")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @PostMapping("/items")
    fun createItem(@Valid @RequestBody dto: ReportItemRequestDto): ReportItemResponseDto {
        return reportMapper.toItemResponseDto(reportService.createItem(reportMapper.toReportItem(dto)))
    }

    /**
     * Updates an existing report item.
     * Only admins and reports responsible users can update items.
     */
    @Operation(summary = "Update a report item")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @PutMapping("/items/{id}")
    fun updateItem(@PathVariable id: Long, @Valid @RequestBody dto: ReportItemRequestDto): ReportItemResponseDto {
        return reportMapper.toItemResponseDto(reportService.updateItem(id, reportMapper.toReportItem(dto)))
    }

    /**
     * Deletes a report item.
     * Only admins and reports responsible users can delete items.
     */
    @Operation(summary = "Delete a report item")
    @PreAuthorize("hasAnyRole('ADMIN', 'REPORTS_RESPONSIBLE')")
    @DeleteMapping("/items/{id}")
    fun deleteItem(@PathVariable id: Long) {
        reportService.deleteItem(id)
    }
}
