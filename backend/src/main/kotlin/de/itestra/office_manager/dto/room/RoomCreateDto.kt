package de.itestra.office_manager.dto.room

import de.itestra.office_manager.model.room.RoomType
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import org.hibernate.validator.constraints.Length

data class RoomCreateDto(
    @Length(min = 1, max = 255) val name: String,
    @Length(min = 1, max = 255) val location: String,
    @Min(0) @Max(512) val capacity: Int,
    val type: RoomType,
)
