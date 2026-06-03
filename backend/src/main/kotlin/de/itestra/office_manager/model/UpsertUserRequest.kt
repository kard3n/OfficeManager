package de.itestra.office_manager.model

data class UpsertUser(
    val id: Long,
    val username: String,
    val preferredUsername: String,
    val picture: String,
    val profile: String,
    val exp: String,
    val iat: String
)