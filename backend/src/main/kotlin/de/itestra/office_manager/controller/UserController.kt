package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.user.UserInfoBasicResponse
import de.itestra.office_manager.dto.user.UserInfoPersonalResponse
import de.itestra.office_manager.mapper.UserMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/users")
class UserController(private val userService: UserService, private val userMapper: UserMapper) {
    @Operation(summary = "Get a list of all users")
    @GetMapping("/all")
    fun getAllUsers(): List<UserInfoBasicResponse> {
        return userService.getAllUsers().map { userMapper.toInfo(it) }
    }

    @Operation(summary = "Gets the personalized info for all users.")
    @GetMapping("/allDetailed")
    @PreAuthorize("hasRole('ADMIN')")
    fun getAllUsersDetailed(): List<UserInfoPersonalResponse> {
        return userService.getAllUsers().map { userMapper.toPersonalInfo(it) }
    }

    @Operation(summary = "Get the current user")
    @GetMapping("/me")
    fun getCurrentUser(): UserInfoPersonalResponse {
        return userMapper.toPersonalInfo(userService.getCurrentUser()!!)
    }

    @Operation(summary = "Set coffee drinking status")
    @PutMapping("/drinksCoffee")
    fun setCoffeeDrinkingStatus(@RequestParam drinksCoffee: Boolean): UserInfoPersonalResponse {
        userService.setCoffeeDrinkingStatus(userService.getCurrentUser()!!, drinksCoffee)
        return userMapper.toPersonalInfo(userService.getCurrentUser()!!)
    }

    @Operation(summary = "Set coffee drinking status of another user")
    @PutMapping("/drinksCoffeeAdmin")
    @PreAuthorize("hasAnyRole('ADMIN')")
    fun setCoffeeDrinkingStatus(
        @RequestParam drinksCoffee: Boolean,
        @RequestParam userID: Long
    ): UserInfoPersonalResponse {
        val user = userService.getUserById(userID) ?: throw RuntimeException("User with id $userID not found")
        userService.setCoffeeDrinkingStatus(user, drinksCoffee)
        user.drinksCoffee = drinksCoffee
        return userMapper.toPersonalInfo(user)
    }

    @Operation(summary = "Get the user IDs of all coffee drinkers")
    @GetMapping("/coffeeDrinkers")
    fun getCoffeeDrinkers(): List<Long> {
        return userService.getCoffeeDrinkers()
    }

    @Operation(summary = "Add a role to the user")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PutMapping("/role")
    fun addRoleToUser(@RequestParam role: Role, @RequestParam userID: Long): UserInfoPersonalResponse {
        val user = userService.addRoleToUser(
            role,
            userService.getUserById(userID) ?: throw RuntimeException("User with id $userID not found")
        )
        return userMapper.toPersonalInfo(user)
    }

    @Operation(summary = "Remove a role from the user. Fails when the last admin is being tried to remove.")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @DeleteMapping("/role")
    fun removeRoleFromUser(@RequestParam role: Role, @RequestParam userID: Long): UserInfoPersonalResponse {
        if (role == Role.ROLE_ADMIN && userService.getUsersByRole(role).size < 2) {
            throw RuntimeException("At least one user with admin role must remain.")
        }
        val user = userService.removeRoleFromUser(
            role,
            userService.getUserById(userID) ?: throw RuntimeException("User with id $userID not found")
        )
        return userMapper.toPersonalInfo(user)
    }

    @Operation(summary = "Get the current user's roles")
    @GetMapping("/role")
    fun getUserRoles(): Set<Role> {
        return userService.getCurrentUser()!!.roles
    }

    @Operation(summary = "Get all report responsibles")
    @GetMapping("/reportResponsibles")
    fun getReportResponsibles(): List<UserInfoBasicResponse> {
        return userService.getReportResponsibles().map { userMapper.toInfo(it) }
    }

}