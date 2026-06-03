package de.itestra.office_manager.dto.user

data class UserInfoBasicResponse(
    val id: Long,
    val username: String,
    val preferredUsername: String,
    val picture: String,
    val profile: String
)