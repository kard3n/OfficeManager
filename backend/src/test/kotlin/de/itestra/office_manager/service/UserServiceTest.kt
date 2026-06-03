package de.itestra.office_manager.service

import de.itestra.office_manager.db.UserRepository
import de.itestra.office_manager.mapper.UserMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.UpsertUser
import de.itestra.office_manager.model.User
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import io.mockk.verifyOrder
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import io.mockk.*
import org.springframework.security.core.Authentication
import org.springframework.security.core.context.SecurityContext
import org.springframework.security.core.context.SecurityContextHolder
import kotlin.test.*

class UserServiceTest {
    lateinit var userService: UserService
    lateinit var userRepository: UserRepository
    lateinit var user_one: User
    lateinit var user_supplies_responsible: User
    lateinit var mapper: UserMapper

    @BeforeTest
    fun setup() {
        userRepository = mockk<UserRepository>()
        mapper = UserMapper()
        userService = UserService(repo = userRepository, mapper = mapper)
        user_one = User(
            1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            roles = mutableSetOf(Role.ROLE_USER),
            mattermostLanguage = "de",
            )
        user_supplies_responsible = User(
            2,
            username = "supplies_user",
            preferredUsername = "Supplies User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE)
        )
    }

    @AfterTest
    fun tearDown() {
        unmockkStatic(SecurityContextHolder::class)
    }

    @Test
    fun testGetUserById() {

        every { userRepository.findUserById(1) } returns user_one
        assertEquals(user_one, userService.getUserById(1))

        every { userRepository.findUserById(23) } returns null
        assertEquals(null, userService.getUserById(23))
        verifyOrder {
            userRepository.findUserById(1)
            userRepository.findUserById(23)
        }
    }

    @Test
    fun testGetReportResponsibles() {
        every { userRepository.findByRolesContaining(Role.ROLE_REPORTS_RESPONSIBLE) } returns listOf(user_supplies_responsible)

        val result = userService.getReportResponsibles()

        assertEquals(1, result.size)
        assertEquals("supplies_user", result[0].username)
        assertTrue(result[0].roles.contains(Role.ROLE_REPORTS_RESPONSIBLE))
        verify { userRepository.findByRolesContaining(Role.ROLE_REPORTS_RESPONSIBLE) }
    }

    @Test
    fun testGetReportResponsiblesEmpty() {
        every { userRepository.findByRolesContaining(Role.ROLE_REPORTS_RESPONSIBLE) } returns emptyList()

        val result = userService.getReportResponsibles()

        assertEquals(0, result.size)
        verify { userRepository.findByRolesContaining(Role.ROLE_REPORTS_RESPONSIBLE) }
    }
}