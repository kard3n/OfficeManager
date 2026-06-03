package de.itestra.office_manager.controller

import de.itestra.office_manager.db.plants.PlantRepository
import de.itestra.office_manager.dto.plant.PlantCaretakerSubstituteInfoDto
import de.itestra.office_manager.dto.plant.PlantCaretakerSubstituteResponseDto
import de.itestra.office_manager.mapper.PlantMapper
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.model.plant.PlantCaretakerSubstitute
import de.itestra.office_manager.service.PlantService
import de.itestra.office_manager.service.UserService
import io.mockk.every
import io.mockk.mockk
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class PlantControllerTest {
    lateinit var userService: UserService
    lateinit var plantService: PlantService
    lateinit var plantMapper: PlantMapper
    lateinit var plantController: PlantController
    lateinit var plantRepository: PlantRepository

    lateinit var user: User
    lateinit var plantWithId: Plant

    @BeforeTest
    fun setup() {
        userService = mockk<UserService>()
        plantService = mockk<PlantService>()
        plantMapper = mockk<PlantMapper>()
        plantRepository = mockk<PlantRepository>()
        plantController = PlantController(plantService, userService, plantMapper, plantRepository)

        user = User(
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
            roles = mutableSetOf(Role.ROLE_USER)
        )

        plantWithId = Plant(
            id = 5,
            primaryCaretaker = user,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 4,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

        every { userService.getCurrentUserNotNullable() } returns user
    }

    @Test
    fun testGetCurrentRequests() {
        val substitution = PlantCaretakerSubstitute(
            id = 3,
            plant = plantWithId,
            substitute = user,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = true
        )

        val substitutionResponse = PlantCaretakerSubstituteResponseDto(
            id = 3,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            plantId = plantWithId.id!!,
            substituteId = user.id,
        )

        every { plantService.getSubstitutionRequests(user.id) } returns listOf(substitution)
        every { plantService.getSubstitutions(user.id) } returns listOf()

        every { plantMapper.toPlantCaretakerSubstituteResponseDto(substitution) } returns substitutionResponse

        assertEquals(
            plantController.getCurrentRequests(),
            PlantCaretakerSubstituteInfoDto(
                listOf(),
                listOf(plantMapper.toPlantCaretakerSubstituteResponseDto(substitution))
            )
        )
    }
}