package de.itestra.office_manager.db

import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface UserRepository : JpaRepository<User, Long>{
    fun findUserById(id: Long): User?
    fun findByDrinksCoffee(drinksCoffee: Boolean): List<User>
    fun findByRolesContaining(role: Role): List<User>
}