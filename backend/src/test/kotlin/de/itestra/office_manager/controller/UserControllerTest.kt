package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.user.UserInfoBasicResponse
import de.itestra.office_manager.dto.user.UserInfoPersonalResponse
import de.itestra.office_manager.mapper.UserMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.service.UserService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class UserControllerTest {
    lateinit var userService: UserService
    lateinit var userMapper: UserMapper
    lateinit var userController: UserController
    lateinit var testUser: User
    lateinit var testSuppliesResponsibleUser: User
    lateinit var testUserInfo: UserInfoBasicResponse
    lateinit var testUserInfoPersonal: UserInfoPersonalResponse

    @BeforeTest
    fun setup() {
        userService = mockk<UserService>()
        userMapper = mockk<UserMapper>()
        userController = UserController(userService, userMapper)
        testUser = User(
            1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_ADMIN, Role.ROLE_REPORTS_RESPONSIBLE)
        )
        testUserInfo = UserInfoBasicResponse(
            id = 1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
        )

        testUserInfoPersonal = UserInfoPersonalResponse(
            id = 1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            drinksCoffee = true,
            roles = listOf(Role.ROLE_USER, Role.ROLE_ADMIN, Role.ROLE_REPORTS_RESPONSIBLE),
        )
    }

    @Test
    fun testGetAllUsers() {
        every { userService.getAllUsers() } returns listOf(testUser)
        every { userMapper.toInfo(testUser) } returns testUserInfo

        assertEquals(listOf(testUserInfo), userController.getAllUsers())

    }

    @Test
    fun testSetDrinksCoffeeAdmin() {
        val drinkingUser = User(
            1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = true,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_ADMIN, Role.ROLE_REPORTS_RESPONSIBLE)
        )

        every { userService.setCoffeeDrinkingStatus(testUser, true) } returns Unit
        every { userService.getUserById(testUser.id) } returns testUser
        every { userService.setCoffeeDrinkingStatus(testUser, false) } returns Unit
        every { userMapper.toPersonalInfo(drinkingUser) } returns testUserInfoPersonal

        assertEquals(testUserInfoPersonal, userController.setCoffeeDrinkingStatus(true, testUser.id))

        verify {
            userService.getUserById(testUser.id)
            userService.setCoffeeDrinkingStatus(testUser, true)
            userMapper.toPersonalInfo(drinkingUser)
        }
    }

}