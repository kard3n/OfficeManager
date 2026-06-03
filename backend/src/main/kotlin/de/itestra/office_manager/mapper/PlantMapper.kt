package de.itestra.office_manager.mapper

import de.itestra.office_manager.dto.plant.PlantCaretakerSubstituteRequestCreateDto
import de.itestra.office_manager.dto.plant.PlantCaretakerSubstituteResponseDto
import de.itestra.office_manager.dto.plant.PlantCreateRequestDto
import de.itestra.office_manager.dto.plant.PlantFertilizationEventCreateRequestDto
import de.itestra.office_manager.dto.plant.PlantFertilizationEventResponseDto
import de.itestra.office_manager.dto.plant.PlantResponseDto
import de.itestra.office_manager.dto.plant.PlantWateringEventCreateRequestDto
import de.itestra.office_manager.dto.plant.PlantWateringEventResponseDto
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.plant.Plant
import de.itestra.office_manager.model.plant.PlantCaretakerSubstitute
import de.itestra.office_manager.model.plant.PlantFertilizationEvent
import de.itestra.office_manager.model.plant.PlantWateringEvent
import org.springframework.stereotype.Component
import java.time.LocalDate

@Component
class PlantMapper {
    fun toPlant(plantCreateRequestDto: PlantCreateRequestDto, user: User): Plant {
        return Plant(
            id = null,
            primaryCaretaker = user,
            name = plantCreateRequestDto.name,
            location = plantCreateRequestDto.location,
            lastWatered = plantCreateRequestDto.lastWatered,
            wateringIntervalDays = plantCreateRequestDto.wateringIntervalDays,
            lastFertilized = plantCreateRequestDto.lastFertilized,
            fertilizationIntervalDays = plantCreateRequestDto.fertilizationIntervalDays,
        )
    }

    fun toPlantResponseDto(plant: Plant): PlantResponseDto {
        return PlantResponseDto(
            id = plant.id!!,
            primaryCaretakerId = plant.primaryCaretaker.id,
            name = plant.name,
            location = plant.location,
            lastWatered = plant.lastWatered,
            wateringIntervalDays = plant.wateringIntervalDays,
            lastFertilized = plant.lastFertilized,
            fertilizationIntervalDays = plant.fertilizationIntervalDays,
        )
    }

    fun toPlantWateringEvent(
        event: PlantWateringEventCreateRequestDto,
        date: LocalDate,
        user: User,
        plant: Plant
    ): PlantWateringEvent {
        return PlantWateringEvent(
            id = null,
            plant,
            user = user,
            date = date
        )
    }

    fun toPlantWateringEventResponseDto(event: PlantWateringEvent): PlantWateringEventResponseDto {
        return PlantWateringEventResponseDto(
            id = event.id!!,
            plantId = event.plant.id!!,
            userId = event.user.id,
            lastWatered = event.date
        )
    }

    fun toPlantFertilizationEvent(
        date: LocalDate,
        user: User,
        plant: Plant
    ): PlantFertilizationEvent {
        return PlantFertilizationEvent(
            id = null,
            plant,
            user = user,
            date = date
        )
    }

    fun toPlantFertilizationEventResponseDto(event: PlantFertilizationEvent): PlantFertilizationEventResponseDto {
        return PlantFertilizationEventResponseDto(
            id = event.id!!,
            plantId = event.plant.id!!,
            userId = event.user.id,
            lastFertilized = event.date
        )
    }

    fun toPlantCaretakerSubstitute(
        request: PlantCaretakerSubstituteRequestCreateDto,
        substitute: User,
        plant: Plant
    ): PlantCaretakerSubstitute {
        return PlantCaretakerSubstitute(
            id = null,
            plant = plant,
            substitute,
            startDate = request.startDate,
            endDate = request.endDate,
            wasAccepted = false
        )
    }

    fun toPlantCaretakerSubstituteResponseDto(substitute: PlantCaretakerSubstitute): PlantCaretakerSubstituteResponseDto {
        return PlantCaretakerSubstituteResponseDto(
            id = substitute.id!!,
            plantId = substitute.plant.id!!,
            substituteId = substitute.substitute.id,
            startDate = substitute.startDate,
            endDate = substitute.endDate,
        )
    }
}