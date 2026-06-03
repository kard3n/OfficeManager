package de.itestra.office_manager

import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import java.time.Instant
import java.util.*
import kotlin.random.Random

class TestUtils {
    companion object {
        /**
         * Creates a random user
         */
        fun generateRandomUser(): User {
            val uniqueId = UUID.randomUUID().toString().take(8)

            val now = Instant.now()
            val oneHourLater = now.plusSeconds(3600)

            return User(
                id = Random.nextLong(1, 100000), // Random ID between 1 and 100k
                username = "user_$uniqueId",
                preferredUsername = "User $uniqueId",
                picture = "https://ui-avatars.com/api/?name=$uniqueId", // A real dummy avatar service
                profile = "https://example.com/users/$uniqueId",
                exp = oneHourLater.epochSecond.toString(),
                iat = now.epochSecond.toString(),
                drinksCoffee = Random.nextBoolean(),
                mattermostId = "",
                mattermostLanguage = "de",
                roles = mutableSetOf(Role.ROLE_USER)
            )
        }
    }
}