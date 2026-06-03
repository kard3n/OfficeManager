package de.itestra.office_manager.model.room

enum class RoomType(val type: String) {
    OFFICE("office"), // Bookable for a day, not per hour
    CONFERENCE("conference"), // Per hour or whole day
    SINGLE_OFFICE("single_office"), // Per hour or whole day
    OTHER("other") // Not bookable
}