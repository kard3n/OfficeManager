package de.itestra.office_manager.service

import de.itestra.office_manager.db.plants.PlantCaretakerSubstituteRepository
import de.itestra.office_manager.db.plants.PlantFertilizationEventRepository
import de.itestra.office_manager.db.plants.PlantRepository
import de.itestra.office_manager.db.plants.PlantWateringEventRepository
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.model.plant.PlantCaretakerSubstitute
import de.itestra.office_manager.model.plant.PlantFertilizationEvent
import de.itestra.office_manager.model.plant.PlantWateringEvent
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.LocalDate
import java.util.UUID
import kotlin.jvm.optionals.getOrNull

/**
 * Service for managing parking spot reservations, including the waiting queue
 */
@Service
class PlantService(
    private val plantRepository: PlantRepository,
    private val plantWateringEventRepository: PlantWateringEventRepository,
    private val plantFertilizationEventRepository: PlantFertilizationEventRepository,
    private val plantCaretakerSubstituteRepository: PlantCaretakerSubstituteRepository
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    /**
     * Creates a new plant
     */
    fun createPlant(plant: Plant): Result<Plant> {
        try {
            val result = Result.success(plantRepository.save(plant))
            logger.info("Plant: ${plant.id} has been successfully created.")
            return result
        } catch (e: Exception) {
            logger.info("Could not create plant: ${e.message}")
            return Result.failure(e)
        }
    }

    /**
     * Delete a plant
     */
    fun deletePlant(plantID: Long): Result<Plant> {
        val plant = plantRepository.findById(plantID).getOrNull()
        if (plant != null) {
            plantRepository.deleteById(plantID)
            logger.info("Plant: ${plant.id} has been deleted.")
            return Result.success(plant)
        }
        logger.info("Could not delete plant: plant with id $plantID not found.")
        return Result.failure(Exception("Plant not found!"))
    }

    /**
     * Saves the watering event, and updates the related plant
     */
    fun waterPlant(plantWateringEvent: PlantWateringEvent): Result<PlantWateringEvent> {

        return try {
            val event = plantWateringEventRepository.save(plantWateringEvent)
            plantWateringEvent.plant.lastWatered = LocalDate.now()
            plantRepository.save(plantWateringEvent.plant)
            logger.info("Plant: ${plantWateringEvent.plant} has been watered.")
            Result.success(event)
        } catch (e: Exception) {
            plantWateringEventRepository.delete(plantWateringEvent)
            Result.failure(e)
        }
    }

    /**
     * Saves the watering event, and updates the related plant
     */
    fun fertilizePlant(plantFertilizationEvent: PlantFertilizationEvent): Result<PlantFertilizationEvent> {
        return try {
            val event = plantFertilizationEventRepository.save(plantFertilizationEvent)
            plantFertilizationEvent.plant.lastFertilized = LocalDate.now()
            plantRepository.save(plantFertilizationEvent.plant)
            Result.success(event)
        } catch (e: Exception) {
            plantFertilizationEventRepository.delete(plantFertilizationEvent)
            Result.failure(e)
        }
    }

    /**
     * Creates a new substitute (can be a request too)
     */
    fun createSubstitution(
        substitute: PlantCaretakerSubstitute, requestCreator: User
    ): Result<PlantCaretakerSubstitute> {
        if (substitute.endDate < substitute.startDate) {
            logger.info("Could not create substitution: start date was before end date.")
            return Result.failure(RuntimeException("The end date can not be earlier than the start date."))
        }

        if (substitute.plant.primaryCaretaker.id != requestCreator.id) {
            logger.info("Failed creating a substitution for plant ${substitute.plant.id}: only the primary caretaker (${substitute.plant.primaryCaretaker.id}) can request substitutes.")
            return Result.failure(RuntimeException("Only the primary caretaker can request substitutes."))
        }

        // Check that the substitution doesn't overlap with an existing one for the plant

        // Count the substitutes whose
        // * start date is before/equals our end date (no substitutions which start after ours ended)
        // * and end date is after/equals our start date (no substitutions which have ended before ours has started)
        // -> counts overlapping substitutes
        val substitutesForPlant =
            plantCaretakerSubstituteRepository.countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                plantId = substitute.plant.id!!, startDate = substitute.endDate, endDate = substitute.startDate
            )
        // if the result is not 0 --> overlap --> fail
        if (substitutesForPlant != 0) {
            logger.info("Failed creating a substitution for plant ${substitute.plant.id}: the requested timeframe (${substitute.startDate} to ${substitute.endDate}) overlaps with another.")
            return Result.failure(RuntimeException("The requested substitution overlaps with another one."))
        }


        logger.info("Created a substitution request plant ${substitute.plant.id}. Requested timeframe ${substitute.startDate} to ${substitute.endDate}. Substitute ID: ${substitute.substitute.id}.")
        return Result.success(plantCaretakerSubstituteRepository.save(substitute))
    }

    /**
     * Accepts a substitution request
     * Checks that the given user is also the requested substitute
     */
    fun acceptSubstitution(substitutionId: Long, user: User): Result<PlantCaretakerSubstitute> {
        val substitute: PlantCaretakerSubstitute? =
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(substitutionId)

        if (substitute == null) {
            logger.info("Substitution accept request failed: substitution $substitutionId does not exist.")
            return Result.failure(RuntimeException("The substitution does not exist."))
        }

        if (substitute.substitute.id != user.id) {
            logger.info("Substitution accept for request $substitutionId failed: requested user is ${substitute.substitute.id}, requesting user is${user.id}.")
            return Result.failure(RuntimeException("The requested substitute and user do not match."))
        }

        substitute.wasAccepted = true
        plantCaretakerSubstituteRepository.save(substitute)
        logger.info("Substitution request $substitutionId was accepted successfully.")
        return Result.success(substitute)
    }

    /**
     * Rejects a substitution request
     * Checks that the given user is also the requested substitute
     */
    fun rejectSubstitution(substitutionId: Long, user: User): Result<PlantCaretakerSubstitute> {
        val substitute: PlantCaretakerSubstitute? =
            plantCaretakerSubstituteRepository.findPlantCaretakerSubstituteById(substitutionId)
        if (substitute == null) {
            logger.info("Substitution reject request failed: substitution $substitutionId does not exist.")
            return Result.failure(RuntimeException("The substitution request does not exist."))
        }

        if (!(substitute.substitute.id == user.id || substitute.plant.primaryCaretaker.id == user.id)) {
            logger.info("Substitution reject for request $substitutionId failed: requested user is ${substitute.substitute.id}, requesting user is${user.id}.")
            return Result.failure(RuntimeException("The requested substitute and user do not match."))
        }

        plantCaretakerSubstituteRepository.delete(substitute)
        return Result.success(substitute)
    }

    /**
     * Returns all existing plants
     */
    fun getPlants(): List<Plant> {
        return plantRepository.findAll()
    }

    /**
     * Returns a single plant
     */
    fun getPlant(id: Long): Plant? {
        return plantRepository.findPlantById(id)
    }

    /**
     * Updates an existing plant with new values
     */
    fun updatePlant(updated: Plant): Result<Plant> {
        val existing = plantRepository.findPlantById(updated.id!!)
        if (existing == null) return Result.failure(RuntimeException("Plant does not exist."))

        existing.primaryCaretaker = updated.primaryCaretaker
        existing.name = updated.name
        existing.location = updated.location
        existing.lastWatered = updated.lastWatered
        existing.wateringIntervalDays = updated.wateringIntervalDays
        existing.lastFertilized = updated.lastFertilized
        existing.fertilizationIntervalDays = updated.fertilizationIntervalDays

        return try {
            logger.info("Updated plant ${updated.id}")
            Result.success(plantRepository.save(existing))
        } catch (e: Exception) {
            logger.info("Plant update failed: ${e.message}")
            Result.failure(e)
        }
    }


    /**
     * Returns the last watering event of a plant
     */
    fun getLatestWateringEventForPlant(plantId: Long): PlantWateringEvent? {
        return plantWateringEventRepository.findFirstByPlantIdOrderByIdDesc(plantId)
    }

    /**
     * Returns the last fertilization event of a plant
     */
    fun getLatestFertilizationEventForPlant(plantId: Long): PlantFertilizationEvent? {
        return plantFertilizationEventRepository.findFirstByPlantIdOrderByIdDesc(plantId)
    }

    /**
     * Checks if a plant exists
     */
    fun plantExists(plantId: Long): Boolean {
        return plantRepository.existsById(plantId)
    }

    /**
     * Gets all open substitution requests where the user is the requested substitute
     */
    fun getSubstitutionRequests(userId: Long): List<PlantCaretakerSubstitute> {
        return plantCaretakerSubstituteRepository.findAllBySubstitute_IdAndWasAccepted(userId, false)
    }

    /**
     * Gets all substitutions of the user (where he is the substitute, NOT his requests)
     */
    fun getSubstitutions(userId: Long): List<PlantCaretakerSubstitute> {
        return plantCaretakerSubstituteRepository.findAllBySubstitute_IdAndWasAccepted(userId, true)
    }

    /**
     * Get all substitution requests created by the user (where he is the one requesting it)
     */
    fun getOutgoingSubstitutionRequests(userId: Long): List<PlantCaretakerSubstitute> {
        return plantCaretakerSubstituteRepository.findAllByPlant_PrimaryCaretaker_IdAndWasAccepted(userId, false)
    }

    fun getSubstituteByPlantId(plantId: Long): List<PlantCaretakerSubstitute> {
        return plantCaretakerSubstituteRepository.findAcceptedByPlantId(plantId)
    }


}