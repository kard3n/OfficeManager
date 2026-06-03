package de.itestra.office_manager.model

import jakarta.persistence.*
import java.util.*

@Entity(name = "user")
@Table(name = "users")
data class User(
    @Id var id: Long,
    var username: String,
    var preferredUsername: String,
    var picture: String,
    var profile: String,
    var exp: String,
    var iat: String,
    var drinksCoffee: Boolean,
    var mattermostId: String,
    var mattermostLanguage: String,
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "user_roles", joinColumns = [JoinColumn(name = "user_id")])
    @ElementCollection(fetch = FetchType.EAGER)
    var roles: MutableSet<Role>
){
    override fun hashCode(): Int {
        return Objects.hash(id)
    }
}

