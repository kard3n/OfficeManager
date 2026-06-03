package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.user.UserInfoBasicResponse
import de.itestra.office_manager.dto.user.UserInfoPersonalResponse
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.UpsertUser
import de.itestra.office_manager.model.User
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Component

@Component
class UserMapper {

    fun toInfo(entity: User): UserInfoBasicResponse =
        UserInfoBasicResponse(
            id = entity.id,
            username = entity.username,
            preferredUsername = entity.preferredUsername,
            picture = entity.picture,
            profile = entity.profile
        )

    fun toPersonalInfo(entity: User): UserInfoPersonalResponse =
        UserInfoPersonalResponse(
            id = entity.id,
            username = entity.username,
            preferredUsername = entity.preferredUsername,
            picture = entity.picture,
            profile = entity.profile,
            drinksCoffee = entity.drinksCoffee,
            roles = entity.roles.toList(),
        )

    fun toUpsert(oidcUser: OidcUser): UpsertUser =
        UpsertUser(
            id = oidcUser.name.toLong(),
            username = oidcUser.fullName,
            preferredUsername = oidcUser.preferredUsername,
            picture = oidcUser.picture,
            profile = oidcUser.profile,
            exp = oidcUser.expiresAt.toString(),
            iat = oidcUser.issuedAt.toString(),
        )

    fun toUser(upsertUser: UpsertUser, drinksCoffee: Boolean, roles: MutableSet<Role>): User =
        User(
            id = upsertUser.id,
            username = upsertUser.username,
            preferredUsername = upsertUser.preferredUsername,
            picture = upsertUser.picture,
            profile = upsertUser.profile,
            exp = upsertUser.exp,
            iat = upsertUser.iat,
            drinksCoffee =  drinksCoffee,
            mattermostId = null.toString(),
            roles = roles,
            mattermostLanguage = null.toString()
        )


}