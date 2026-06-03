package de.itestra.office_manager.controller

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

@RestController
class MeController {

    @GetMapping("/api/me")
    fun me(@AuthenticationPrincipal principal: OidcUser?): ResponseEntity<Any> {
        return if (principal == null) {
            ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
        } else {
            ResponseEntity.ok(
                mapOf(
                    "id" to principal.subject,
                    "email" to principal.email,
                    "name" to principal.fullName,
                    "roles" to principal.authorities.map { it.authority },
                    "picture" to principal.picture
                )
            )
        }
    }
}