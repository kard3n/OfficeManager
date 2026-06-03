package de.itestra.office_manager.dto.room

import de.itestra.office_manager.model.room.RoomType
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import org.hibernate.validator.constraints.Length

data class RoomResponseDto(
    val id: Long,
    val name: String,
    val location: String,
    val capacity: Int,
    val type: RoomType,
)
