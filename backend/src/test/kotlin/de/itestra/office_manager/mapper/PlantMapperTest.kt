package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.plant.*
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.model.plant.PlantFertilizationEvent
import de.itestra.office_manager.model.plant.PlantWateringEvent
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class PlantMapperTest {
    lateinit var plantMapper: PlantMapper
    lateinit var user: User
    lateinit var plant: Plant

    @BeforeTest
    fun setup() {
        plantMapper = PlantMapper()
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
        plant = Plant(
            id = 5,
            primaryCaretaker = user,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 7,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

    }

    @Test
    fun testToPlant() {
        val plantCreateRequestDto: PlantCreateRequestDto = PlantCreateRequestDto(
            primaryCaretakerId = 1,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 7,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

        val plant: Plant = Plant(
            id = null,
            primaryCaretaker = user,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 7,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

        assertEquals(plant, plantMapper.toPlant(plantCreateRequestDto, user))
    }

    @Test
    fun testToPlantResponseDto() {
        val plantResponseDto: PlantResponseDto = PlantResponseDto(
            primaryCaretakerId = 1,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 7,
            id = 5,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

        assertEquals(plantResponseDto, plantMapper.toPlantResponseDto(plant))
    }

    @Test
    fun testToPlantWateringEvent() {
        val plantWateringEventCreateRequestDto = PlantWateringEventCreateRequestDto(
            plantId = 9
        )

        val plantWateringEvent: PlantWateringEvent = PlantWateringEvent(
            id = null,
            plant,
            user = user,
            date = LocalDate.of(2025, 1, 1)
        )

        assertEquals(
            plantWateringEvent,
            plantMapper.toPlantWateringEvent(plantWateringEventCreateRequestDto, LocalDate.of(2025, 1, 1), user, plant)
        )
    }

    @Test
    fun testToPlantWateringEventResponseDto() {
        val plantWateringEvent: PlantWateringEvent = PlantWateringEvent(
            id = 4,
            plant,
            user = user,
            date = LocalDate.of(2025, 1, 1)
        )

        val plantWateringEventResponseDto = PlantWateringEventResponseDto(
            id = 4,
            plantId = 5,
            lastWatered = LocalDate.of(2025, 1, 1),
            userId = 1
        )

        assertEquals(plantWateringEventResponseDto, plantMapper.toPlantWateringEventResponseDto(plantWateringEvent))
    }

    @Test
    fun testToPlantFertilizationEvent() {
        val plantFertilizationEventCreateRequestDto = PlantFertilizationEventCreateRequestDto(
            plantId = 9
        )

        val plantFertilizationEvent: PlantFertilizationEvent = PlantFertilizationEvent(
            id = null,
            plant,
            user = user,
            date = LocalDate.of(2025, 1, 1)
        )

        assertEquals(
            plantFertilizationEvent,
            plantMapper.toPlantFertilizationEvent(
                LocalDate.of(2025, 1, 1),
                user,
                plant
            )
        )
    }

    @Test
    fun testToPlantFertilizationEventResponseDto() {
        val plantFertilizationEvent: PlantFertilizationEvent = PlantFertilizationEvent(
            id = 4,
            plant,
            user = user,
            date = LocalDate.of(2025, 1, 1)
        )

        val plantFertilizationEventResponseDto = PlantFertilizationEventResponseDto(
            id = 4,
            plantId = 5,
            lastFertilized = LocalDate.of(2025, 1, 1),
            userId = 1
        )

        assertEquals(
            plantFertilizationEventResponseDto,
            plantMapper.toPlantFertilizationEventResponseDto(plantFertilizationEvent)
        )
    }
}