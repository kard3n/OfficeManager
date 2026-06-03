package de.itestra.office_manager.dto.lunch

import java.time.LocalDate

/**
 * Response DTO for archived lunch order summaries.
 */
data class ArchivedLunchOrderResponseDto(
    val restaurantName: String,
    val eventDate: LocalDate,
    val participantCount: Int
)
