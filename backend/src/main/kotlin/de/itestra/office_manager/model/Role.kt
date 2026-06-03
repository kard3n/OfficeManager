package de.itestra.office_manager.model

/**
 * Enum for the available roles
 * @property ROLE_ADMIN Role for admins
 * @property ROLE_USER General role given to all users
 * @property ROLE_REPORTS_RESPONSIBLE Role for reports responsible users
 * @property ROLE_LUNCH_RESPONSIBLE Role for lunch responsible users
 */
enum class Role {
    ROLE_USER,
    ROLE_ADMIN,
    ROLE_REPORTS_RESPONSIBLE,
    ROLE_LUNCH_RESPONSIBLE
}