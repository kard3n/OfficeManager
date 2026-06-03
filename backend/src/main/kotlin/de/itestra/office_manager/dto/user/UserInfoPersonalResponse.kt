package de.itestra.office_manager.dto.user

import de.itestra.office_manager.model.Role

/**
 * Contains info about a user, including details that should not be published to others
 */
data class UserInfoPersonalResponse(
    val id: Long,
    val username: String,
    val preferredUsername: String,
    val picture: String,
    val profile: String,
    val drinksCoffee: Boolean,
    val roles: List<Role>
)