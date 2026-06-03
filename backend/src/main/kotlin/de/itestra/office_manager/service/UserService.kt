package de.itestra.office_manager.service

import de.itestra.office_manager.db.UserRepository
import de.itestra.office_manager.mapper.UserMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.UpsertUser
import de.itestra.office_manager.model.User
import jakarta.transaction.Transactional
import org.slf4j.LoggerFactory
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Service

@Service
class UserService(
    private val repo: UserRepository,
    private val mapper: UserMapper
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    @Transactional
    fun upsert(upsertUser: UpsertUser): Result<User> {
        // Try to get user data. If it exists, maintain those that are nor provided by the UpsertUser

        val existingUser = repo.findUserById(upsertUser.id)

        return try {
            if (existingUser != null) {
                val newUser = mapper.toUser(upsertUser, existingUser.drinksCoffee, existingUser.roles)
                logger.info("User ${upsertUser.id} was created successfully.")
                Result.success(repo.save(newUser))
            }
            else{
                // If it is the first user: add the admin role to it
                val isFirstUser = repo.count() == 0L
                val newUser = mapper.toUser(upsertUser, false, mutableSetOf(Role.ROLE_USER))
                if(isFirstUser){
                    newUser.roles.add(Role.ROLE_ADMIN)
                }
                logger.info("User ${upsertUser.id} was created successfully and received the ADMIN role due to being the first user to be registered.")
                Result.success(repo.save(newUser))
            }

        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Return single user
     */
    fun getUserById(id: Long): User? {
        return repo.findUserById(id)
    }

    fun getCurrentUser(): User? {
        val id = SecurityContextHolder.getContext().authentication.name.toLong()
        return repo.findUserById(id)
    }

    /**
     * Gets the current user, throws an error if it is null
     */
    fun getCurrentUserNotNullable(): User {
        val user = getCurrentUser()
        if (user != null) {
            return user
        }
        else{
            throw RuntimeException("User not found.")
        }
    }

    /**
     * Get all users
     */
    fun getAllUsers(): List<User> {
        return repo.findAll()
    }

    /**
     * Sets the coffee drinking status
     */
    fun setCoffeeDrinkingStatus(user: User, drinksCoffee: Boolean){
        user.drinksCoffee = drinksCoffee
        repo.save(user)
    }

    /**
     * Gets all users who drink coffee
     */
    fun getCoffeeDrinkers(): List<Long> {
        return repo.findByDrinksCoffee(true).map { it.id }
    }

    /**
     * Sets the mattermostId
     */
    fun setMattermostID(user: User, mattermostId: String){
        user.mattermostId = mattermostId
        repo.save(user)
    }

    /**
     * Sets the mattermostLanguage
     */
    fun setMattermostLanguage(user: User, mattermostLanguage: String){
        user.mattermostLanguage = mattermostLanguage
        repo.save(user)
    }

    /**
    * Gets all users who are supplies responsible
    */
    fun getReportResponsibles(): List<User> {
        return repo.findByRolesContaining(Role.ROLE_REPORTS_RESPONSIBLE)
    }

    /**
     * Adds a role to a user
     */
    fun addRoleToUser(role: Role, user: User): User {
        logger.info("Role $role added to user ${user.id}")
        user.roles.add(role)
        return repo.save(user)
    }

    /**
     * Removes a role from a user
     */
    fun removeRoleFromUser(role: Role, user: User): User {
        logger.info("Role $role removed from user ${user.id}")
        user.roles.remove(role)
        return repo.save(user)
    }

    /**
     * Get users by role
     */
    fun getUsersByRole(role: Role): List<User> {
        return repo.findByRolesContaining(role)
    }
}
