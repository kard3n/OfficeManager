package de.itestra.office_manager.service

import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.springframework.context.MessageSource
import java.util.Locale
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class TranslationServiceTest {

    // Mocks
    private lateinit var messageSource: MessageSource
    private lateinit var mattermostService: MattermostService

    // Class under Test
    private lateinit var translationService: TranslationService

    // Test Data
    private lateinit var baseUser: User

    @BeforeTest
    fun setup() {
        messageSource = mockk()
        mattermostService = mockk()
        translationService = TranslationService(messageSource, mattermostService)

        baseUser = User(
            id = 1,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "pic",
            profile = "prof",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "mm_id",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER)
        )
    }

    @Test
    fun `translate with valid language code uses correct locale`() {
        val key = "test.key"
        val args = arrayOf<Any>("Arg1")
        val expected = "Übersetzung"

        every {
            messageSource.getMessage(key, args, Locale.forLanguageTag("de"))
        } returns expected

        val result = translationService.translate(key, "de", *args)

        assertEquals(expected, result)
        verify { messageSource.getMessage(key, args, Locale.forLanguageTag("de")) }
    }

    @Test
    fun `translate with null language code falls back to English`() {
        val key = "test.key"
        val expected = "Translation"

        every {
            messageSource.getMessage(key, emptyArray(), Locale.ENGLISH)
        } returns expected

        val result = translationService.translate(key, null)

        assertEquals(expected, result)
    }

    @Test
    fun `translate with user uses users mattermost language`() {
        val key = "test.key"
        val expected = "Welcome"

        val englishUser = baseUser.copy(mattermostLanguage = "en")

        every { mattermostService.checkMattermostUserInformation(englishUser) } returns englishUser

        every {
            messageSource.getMessage(key, emptyArray(), Locale.forLanguageTag("en"))
        } returns expected

        val result = translationService.translate(key, englishUser)

        assertEquals(expected, result)

        verify { mattermostService.checkMattermostUserInformation(englishUser) }
    }

    @Test
    fun `translate with user having blank language falls back to English`() {
        val key = "test.key"
        val expected = "Hello"

        val blankUser = baseUser.copy(mattermostLanguage = "")

        every { mattermostService.checkMattermostUserInformation(blankUser) } returns blankUser

        every {
            messageSource.getMessage(key, emptyArray(), Locale.forLanguageTag("en"))
        } returns expected

        val result = translationService.translate(key, blankUser)

        assertEquals(expected, result)
    }

    @Test
    fun `translate passes varargs correctly`() {
        val key = "greet.user"
        val arg1 = "Max"
        val arg2 = 42
        val expected = "Hallo Max, Nummer 42"

        every { mattermostService.checkMattermostUserInformation(baseUser) } returns baseUser

        every {
            messageSource.getMessage(key, match { it[0] == "Max" && it[1] == 42 }, any())
        } returns expected

        val result = translationService.translate(key, baseUser, arg1, arg2)

        assertEquals(expected, result)
    }
}