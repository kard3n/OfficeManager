package de.itestra.office_manager.controller

import de.itestra.office_manager.db.plants.PlantRepository
import de.itestra.office_manager.dto.plant.*
import de.itestra.office_manager.mapper.PlantMapper
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.service.PlantService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.time.LocalDate


@RestController
@RequestMapping("/plants")
class PlantController(
    private val plantService: PlantService,
    private val userService: UserService,
    private val plantMapper: PlantMapper,
    private val plantRepository: PlantRepository
) {
    /**
     * Creates a new plant
     */
    @Operation(summary = "Creates a new plant.")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PostMapping("/create")
    fun createPlant(@Valid @RequestBody newPlant: PlantCreateRequestDto): PlantResponseDto {

        val caretaker = userService.getUserById(newPlant.primaryCaretakerId)
        if (caretaker == null) {
            throw RuntimeException("User doesn't exist.")
        }

        val plantDto = PlantCreateRequestDto(
            primaryCaretakerId = caretaker.id,
            name = newPlant.name,
            location = newPlant.location,
            lastWatered = newPlant.lastWatered,
            wateringIntervalDays = newPlant.wateringIntervalDays,
            lastFertilized = newPlant.lastFertilized,
            fertilizationIntervalDays = newPlant.fertilizationIntervalDays,
        )

        val creationResult = plantService.createPlant(plantMapper.toPlant(plantDto, caretaker))

        return plantMapper.toPlantResponseDto(creationResult.getOrThrow())
    }

    /**
     * Delete a plant
     */
    @Operation(summary = "Delete a plant.")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @DeleteMapping("/{id}")
    fun deletePlant(@PathVariable id: Long): PlantResponseDto {
        val result = plantService.deletePlant(id)
        return plantMapper.toPlantResponseDto(result.getOrThrow())
    }

    /**
     * Update an existing plant
     */
    @Operation(summary = "Update an existing plant")
    @PutMapping("/update")
    fun updatePlant(@Valid @RequestBody update: PlantUpdateRequestDto): PlantResponseDto {
        val caretaker = userService.getUserById(update.primaryCaretakerId)
        if (caretaker == null) {
            throw RuntimeException("User doesn't exist.")
        }

        val plant = this.getPlantOrError(update.plantID)

        plant.primaryCaretaker = caretaker
        plant.name = update.name
        plant.location = update.location
        plant.lastWatered = update.lastWatered
        plant.wateringIntervalDays = update.wateringIntervalDays
        plant.lastFertilized = update.lastFertilized
        plant.fertilizationIntervalDays = update.fertilizationIntervalDays

        val result = plantService.updatePlant(plant)
        return plantMapper.toPlantResponseDto(result.getOrThrow())
    }

    /**
     * Creates a new plant watering event for the current date. The plant is updated automatically.
     */
    @Operation(summary = "Creates a new plant watering event.")
    @PostMapping("/water")
    fun waterPlant(@Valid @RequestBody event: PlantWateringEventCreateRequestDto): PlantWateringEventResponseDto {
        val user = userAndPlantExist(event.plantId)

        val result =
            plantService.waterPlant(
                plantMapper.toPlantWateringEvent(
                    event,
                    LocalDate.now(),
                    user,
                    this.getPlantOrError(event.plantId)
                )
            ).getOrThrow()

        return plantMapper.toPlantWateringEventResponseDto(result)
    }

    /**
     * Creates a new plant fertilization event for the current date. The plant is updated automatically.
     */
    @Operation(summary = "Creates a new plant fertilization event.")
    @PostMapping("/fertilize")
    fun fertilizePlant(@Valid @RequestBody event: PlantFertilizationEventCreateRequestDto): PlantFertilizationEventResponseDto {
        val user = userAndPlantExist(event.plantId)


        val result =
            plantService.fertilizePlant(
                plantMapper.toPlantFertilizationEvent(
                    LocalDate.now(),
                    user,
                    this.getPlantOrError(event.plantId)
                )
            )
                .getOrThrow()

        return plantMapper.toPlantFertilizationEventResponseDto(result)
    }

    /**
     * Gets all plants
     */
    @Operation(summary = "Get all plants and the day they were last watered")
    @GetMapping("")
    fun getPlants(): List<PlantResponseDto> {
        return plantService.getPlants().map { plant -> plantMapper.toPlantResponseDto(plant) }
    }

    /**
     * Creates a new substitution request
     */
    @Operation(summary = "Create a new substitution request.")
    @PostMapping("/substitution/request")
    fun requestSubstitution(@Valid @RequestBody request: PlantCaretakerSubstituteRequestCreateDto): PlantCaretakerSubstituteResponseDto {
        val user = userService.getCurrentUserNotNullable()

        val substitute = userService.getUserById(request.substituteId)
        if (substitute == null) {
            throw RuntimeException("Substitute user doesn't exist.")
        }

        val plant = plantService.getPlant(request.plantId)
        if (plant == null) {
            throw RuntimeException("Plant doesn't exist.")
        }

        val result = plantService.createSubstitution(
            substitute = plantMapper.toPlantCaretakerSubstitute(
                request,
                substitute,
                plant
            ),
            requestCreator = user
        )

        return plantMapper.toPlantCaretakerSubstituteResponseDto(result.getOrThrow())
    }

    /**
     * Endpoint for accepting an invitation to be a substitute plant caretaker
     */
    @Operation(summary = "Accept an invitation to be a substitute plant caretaker.")
    @PutMapping("/substitution/accept")
    fun acceptSubstitution(@Valid @RequestBody acceptDto: PlantCaretakerSubstitutionAcceptDto): PlantCaretakerSubstituteResponseDto {
        val user = userService.getCurrentUserNotNullable()

        val result = plantService.acceptSubstitution(acceptDto.substitutionId, user)

        return plantMapper.toPlantCaretakerSubstituteResponseDto(result.getOrThrow())
    }

    /**
     * Endpoint for rejecting an invitation to be a substitute plant caretaker
     */
    @Operation(summary = "Reject an invitation to be a substitute plant caretaker.")
    @DeleteMapping("/substitution/reject")
    fun rejectSubstitution(@Valid @RequestBody rejectDTO: PlantCaretakerSubstitutionRejectDto): PlantCaretakerSubstituteResponseDto {
        val user = userService.getCurrentUserNotNullable()

        val result = plantService.rejectSubstitution(rejectDTO.substitutionId, user)

        return plantMapper.toPlantCaretakerSubstituteResponseDto(result.getOrThrow())
    }

    /**
     * Returns all substitution requests where the user is the substitute or requested as a substitute
     */
    @Operation(summary = "Returns all substitution requests where the user is the substitute or requested as a substitute.")
    @GetMapping("/substitution/own")
    fun getCurrentRequests(): PlantCaretakerSubstituteInfoDto {
        val user = userService.getCurrentUserNotNullable()

        val substitutions = plantService.getSubstitutions(user.id)
            .map { plantMapper.toPlantCaretakerSubstituteResponseDto(it) }
        val requests = plantService.getSubstitutionRequests(user.id)
            .map { plantMapper.toPlantCaretakerSubstituteResponseDto(it) }

        return PlantCaretakerSubstituteInfoDto(substitutions, requests)
    }

    @Operation(summary = "Returns all substitution requests created by the user (where he is the one requesting it)")
    @GetMapping("/substitution/outgoing")
    fun getOutgoingSubstitutionRequests(): List<PlantCaretakerSubstituteResponseDto> {
        val user = userService.getCurrentUserNotNullable()
        return plantService.getOutgoingSubstitutionRequests(user.id)
            .map { plantMapper.toPlantCaretakerSubstituteResponseDto(it) }
    }


    /**
     * Returns the user if both the given user and plant exist
     * @throws RuntimeException when either the user or plant don't exist
     */
    private fun userAndPlantExist(plantId: Long): User {
        // check that the plant exists
        if (!plantService.plantExists(plantId)) {
            throw RuntimeException("Plant doesn't exist.")
        }

        return userService.getCurrentUserNotNullable()
    }

    /**
     * Returns the plant with the given ID.
     * @throws RuntimeException if the plant does not exist
     */
    private fun getPlantOrError(plantID: Long): Plant {
        val plant = plantRepository.findPlantById(plantID)
        if (plant == null) {
            throw RuntimeException("Plant not found.")
        }
        return plant
    }
}