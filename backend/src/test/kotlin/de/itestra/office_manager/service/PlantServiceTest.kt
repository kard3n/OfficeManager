package de.itestra.office_manager.service

import de.itestra.office_manager.db.plants.PlantCaretakerSubstituteRepository
import de.itestra.office_manager.db.plants.PlantFertilizationEventRepository
import de.itestra.office_manager.db.plants.PlantRepository
import de.itestra.office_manager.db.plants.PlantWateringEventRepository
import de.itestra.office_manager.model.Role
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.model.plant.PlantCaretakerSubstitute
import de.itestra.office_manager.model.plant.PlantWateringEvent
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import io.mockk.verifyOrder
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class PlantServiceTest {
    lateinit var plantRepository: PlantRepository
    lateinit var plantWateringEventRepository: PlantWateringEventRepository
    lateinit var plantFertilizationEventRepository: PlantFertilizationEventRepository
    lateinit var plantCaretakerSubstituteRepository: PlantCaretakerSubstituteRepository
    lateinit var plantService: PlantService
    lateinit var plant_no_id: Plant
    lateinit var plant_with_id: Plant
    lateinit var user: User
    lateinit var user_twelve: User

    @BeforeTest
    fun setup() {
        plantRepository = mockk<PlantRepository>()
        plantWateringEventRepository = mockk<PlantWateringEventRepository>()
        plantFertilizationEventRepository = mockk()
        plantCaretakerSubstituteRepository = mockk()
        plantService = PlantService(
            plantRepository, plantWateringEventRepository,
            plantFertilizationEventRepository = plantFertilizationEventRepository,
            plantCaretakerSubstituteRepository = plantCaretakerSubstituteRepository,
        )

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
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE),
            mattermostLanguage = "de",
        )

        user_twelve = User(
            12,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE),
            mattermostLanguage = "de",
        )

        plant_no_id = Plant(
            id = null,
            primaryCaretaker = user,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 4,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )

        plant_with_id = Plant(
            id = 5,
            primaryCaretaker = user,
            name = "PlantName",
            location = "PlantLocation",
            lastWatered = LocalDate.of(2025, 1, 1),
            wateringIntervalDays = 4,
            lastFertilized = LocalDate.of(2021, 2, 2),
            fertilizationIntervalDays = 5
        )
    }

    @Test
    fun testCreatePlant() {
        every { plantRepository.save(plant_no_id) } returns plant_no_id
        assertEquals(Result.success(plant_no_id), plantService.createPlant(plant_no_id))
        verify { plantRepository.save(plant_no_id) }
    }

    @Test
    fun testWaterPlantExists() {
        val wateringEventNoId = PlantWateringEvent(
            id = null, plant_with_id, user = user, date = LocalDate.of(2025, 1, 1)
        )

        val wateringEventWithId = PlantWateringEvent(
            id = 4, plant_with_id
            , user = user, date = LocalDate.of(2025, 1, 1)
        )

        every { plantRepository.findPlantById(5) } returns plant_no_id
        every { plantWateringEventRepository.save(wateringEventNoId) } returns wateringEventWithId
        every { plantRepository.save(plant_with_id) } returns plant_with_id

        assertEquals(Result.success(wateringEventWithId), plantService.waterPlant(wateringEventNoId))

        verifyOrder {
            plantWateringEventRepository.save(wateringEventNoId)
            plantRepository.save(plant_with_id)
        }
    }

    @Test
    fun testGetPlants() {
        every { plantRepository.findAll() } returns listOf(plant_with_id, plant_no_id)

        assertEquals(listOf(plant_with_id, plant_no_id), plantService.getPlants())
        verify { plantRepository.findAll() }
    }

    @Test
    fun testGetLatestWateringEventForPlant() {
        val event = PlantWateringEvent(
            id = 3, plant_with_id, user = user, date = LocalDate.of(2025, 1, 1)
        )

        every { plantWateringEventRepository.findFirstByPlantIdOrderByIdDesc(5) } returns event
        assertEquals(event, plantService.getLatestWateringEventForPlant(5))

        verify { plantWateringEventRepository.findFirstByPlantIdOrderByIdDesc(5) }
    }

    @Test
    fun testPlantExists() {
        every { plantRepository.existsById(5) } returns true
        every { plantRepository.existsById(3) } returns false

        assertEquals(true, plantService.plantExists(5))
        assertEquals(false, plantService.plantExists(3))

        verifyOrder {
            plantRepository.existsById(5)
            plantRepository.existsById(3)
        }
    }

    @Test
    fun testAcceptSubstitutionSuccess() {
        val substitute = PlantCaretakerSubstitute(
            id = 3,
            plant = plant_with_id,
            substitute = user,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = true
        )

        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3) } returns substitute
        every { plantCaretakerSubstituteRepository.save(substitute) } returns substitute

        val result = plantService.acceptSubstitution(3, user)
        assertEquals(result, Result.success(substitute))

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3)
            plantCaretakerSubstituteRepository.save(substitute)
        }
    }

    @Test
    fun testAcceptSubstitutionFail() {

        // Check that it fails if the substitution does not exist
        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3) } returns null

        var result = plantService.acceptSubstitution(3, user)

        assertEquals("The substitution does not exist.", result.exceptionOrNull()?.message)

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3)
        }

        // Check that it fails if the user is not the requested substitute
        val substitute = PlantCaretakerSubstitute(
            id = 1,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 1) } returns substitute

        result = plantService.acceptSubstitution(1, user)

        assertEquals("The requested substitute and user do not match.", result.exceptionOrNull()?.message)

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 1)
        }
    }

    @Test
    fun testCreateSubstitutionSuccess() {
        // caretake of plant_with_id is user
        val substituteRequest = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        val substituteResult = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        every {
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = 5, startDate = LocalDate.of(2025, 2, 2), endDate = LocalDate.of(2025, 1, 1)
            )
        } returns 0

        every { plantCaretakerSubstituteRepository.save(substituteRequest) } returns substituteResult


        val result = plantService.createSubstitution(substitute = substituteRequest, requestCreator = user)

        assertEquals(result, Result.success(substituteRequest))

        verifyOrder {
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = 5, startDate = LocalDate.of(2025, 2, 2), endDate = LocalDate.of(2025, 1, 1)
            )
            plantCaretakerSubstituteRepository.save(substituteRequest)
        }
    }

    @Test
    fun testCreateSubstitutionOverlapFail() {
        // caretake of plant_with_id is user
        val substituteRequest = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        every {
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = 5, startDate = LocalDate.of(2025, 2, 2), endDate = LocalDate.of(2025, 1, 1)
            )
        } returns 1


        val result = plantService.createSubstitution(substitute = substituteRequest, requestCreator = user)

        assertEquals("The requested substitution overlaps with another one.", result.exceptionOrNull()!!.message)

        verifyOrder {
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = 5, startDate = LocalDate.of(2025, 2, 2), endDate = LocalDate.of(2025, 1, 1)
            )
        }
    }

    @Test
    fun testCreateSubstitutionDatesSameDateSuccess() {
        // caretake of plant_with_id is user (id = 1)
        val substituteRequest = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 1, 1),
            wasAccepted = false
        )

        val substituteResult = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 1, 1),
            wasAccepted = false
        )

        every {
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = 5, startDate = LocalDate.of(2025, 1, 1), endDate = LocalDate.of(2025, 1, 1)
            )
        } returns 0

        every { plantCaretakerSubstituteRepository.save(substituteRequest) } returns substituteResult

        val result = plantService.createSubstitution(substitute = substituteRequest, requestCreator = user)

        assertTrue(result.isSuccess)
    }

    @Test
    fun testCreateSubstitutionCaretakerNotMatchFail() {
        // caretake of plant_with_id is user (id = 1)
        val substituteRequest = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        val result = plantService.createSubstitution(substitute = substituteRequest, requestCreator = user_twelve)

        assertEquals("Only the primary caretaker can request substitutes.", result.exceptionOrNull()!!.message)
    }

    @Test
    fun testCreateSubstitutionDatesWrongOrderFail() {
        // caretake of plant_with_id is user (id = 1)
        val substituteRequest = PlantCaretakerSubstitute(
            id = null,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 2, 1),
            endDate = LocalDate.of(2025, 1, 1),
            wasAccepted = false
        )

        val result = plantService.createSubstitution(substitute = substituteRequest, requestCreator = user)

        assertEquals("The end date can not be earlier than the start date.", result.exceptionOrNull()!!.message)
    }

    @Test
    fun testGetSubstitutionRequests(){
        val substitute = PlantCaretakerSubstitute(
            id = 3,
            plant = plant_with_id,
            substitute = user,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        every {plantCaretakerSubstituteRepository.findAllBySubstitute_IdAndWasAccepted(substituteId = user.id, wasAccepted = false)} returns listOf(
            substitute
        )

        assertEquals(plantService.getSubstitutionRequests(user.id), listOf(substitute))

        verify { plantCaretakerSubstituteRepository.findAllBySubstitute_IdAndWasAccepted(substituteId = user.id, wasAccepted = false) }
    }

    @Test
    fun testRejectSubstitutionSuccessSubstitude() {
        val substitute = PlantCaretakerSubstitute(
            id = 3,
            plant = plant_with_id,
            substitute = user,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = true
        )

        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3) } returns substitute
        every { plantCaretakerSubstituteRepository.delete(substitute) } returns Unit

        val result = plantService.rejectSubstitution(3, user)
        assertEquals(result, Result.success(substitute))

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3)
            plantCaretakerSubstituteRepository.delete(substitute)
        }
    }

    @Test
    fun testRejectSubstitutionSuccessRequester() {
        val substitute = PlantCaretakerSubstitute(
            id = 3,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = true
        )

        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3) } returns substitute
        every { plantCaretakerSubstituteRepository.delete(substitute) } returns Unit

        val result = plantService.rejectSubstitution(3, user)
        assertEquals(result, Result.success(substitute))

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3)
            plantCaretakerSubstituteRepository.delete(substitute)
        }
    }

    @Test
    fun testRejectSubstitutionFail() {
        // Check that it returns an error if the substitution request does not exist
        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3) } returns null

        var result = plantService.rejectSubstitution(3, user)

        assertEquals("The substitution request does not exist.", result.exceptionOrNull()?.message)

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 3)
        }

        // Check that it fails if the user is not the requested substitute
        val substitute = PlantCaretakerSubstitute(
            id = 1,
            plant = plant_with_id,
            substitute = user_twelve,
            startDate = LocalDate.of(2025, 1, 1),
            endDate = LocalDate.of(2025, 2, 2),
            wasAccepted = false
        )

        every { plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 1) } returns substitute

        result = plantService.rejectSubstitution(1, User(
            14,
            username = "test_user",
            preferredUsername = "Test User",
            picture = "picture",
            profile = "profile",
            exp = "exp",
            iat = "iat",
            drinksCoffee = false,
            mattermostId = "",
            mattermostLanguage = "de",
            roles = mutableSetOf(Role.ROLE_USER, Role.ROLE_REPORTS_RESPONSIBLE)
        ))

        assertEquals("The requested substitute and user do not match.", result.exceptionOrNull()?.message)

        verifyOrder {
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(id = 1)
        }
    }
}