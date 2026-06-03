package de.itestra.office_manager.controller

import de.itestra.office_manager.dto.parking.*
import de.itestra.office_manager.mapper.ParkingMapper
import de.itestra.office_manager.service.ParkingService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.web.bind.annotation.*
import java.time.LocalDate


@RestController
@RequestMapping("/parking")
class ParkingController(
    private val parkingService: ParkingService,
    private val userService: UserService,
    private val parkingMapper: ParkingMapper,
) {


    /**
     * Creates a new reservation.
     * If no spaces are available for that date, a waiting queue entry is created.
     * It is not checked if a user already has a reservation for a specific date,
     * therefore they can have multiple reservations per day
     */
    @Operation(summary = "Creates a new reservation. If no reservations are available for that date, creates a waiting queue entry.")
    @PostMapping("/createReservation")
    fun createReservation(@Valid @RequestBody newReservation: ParkingSpotReservationCreateRequestDto): ParkingSpotReservationCreateResponseDto {
        val user = userService.getCurrentUserNotNullable()

        val reservationResult =
            parkingService.createReservation(parkingMapper.toParkingSpotReservation(newReservation, user))

        if (reservationResult.isFailure) {
            return parkingMapper.toParkingSpotReservationResponseDto(
                parkingService.createWaitingListEntry(
                    parkingMapper.toParkingSpotWaitingQueueEntry(
                        newReservation,
                        user
                    )
                )
            )
        } else {
            return parkingMapper.toParkingSpotReservationResponseDto(reservationResult.getOrNull()!!)
        }

    }

    /**
     * Gets all reservations and waiting queue entries for a date
     */
    @Operation(summary = "Returns all reservations and waiting queue entries for a specific date")
    @GetMapping("/getReservations")
    fun getReservations(@DateTimeFormat(iso = DateTimeFormat.ISO.DATE) date: LocalDate): ParkingSpotReservationGetResponseDto {
        return parkingMapper.toParkingSpotReservationGetResponseDto(
            reservations = parkingService.getReservationsForDate(
                date
            ), waitingQueue = parkingService.getWaitingQueueForDate(date)
        )
    }

    /**
     * Cancels a reservation
     */
    @Operation(summary = "Deletes a reservation")
    @DeleteMapping("/deleteReservation")
    fun deleteReservation(reservationId: Long): ParkingSpotEntryDto {
        val result = parkingService.deleteReservation(reservationId)
        if (result.isSuccess) {
            return parkingMapper.toParkingSpotEntryDto(result.getOrNull()!!)
        }
        throw RuntimeException(result.exceptionOrNull()!!.message)
    }

    /**
     * Deletes a waiting queue entry
     */
    @Operation(summary = "Deletes a waiting queue entry")
    @DeleteMapping("/deleteWaitingQueueEntry")
    fun deleteWaitingQueueEntry(reservationId: Long): ParkingSpotEntryDto {
        val result = parkingService.deleteWaitingQueueEntry(reservationId)
        if (result.isSuccess) {
            return parkingMapper.toParkingSpotEntryDto(result.getOrNull()!!)
        }
        throw RuntimeException(result.exceptionOrNull()!!.message)
    }

    /**
     * Get the max number of available parking spaces
     */
    @Operation(summary = "Get the amount of existing parking spaces")
    @GetMapping(value = ["/getSpaces"])
    fun getNumParkingSpaces(): ParkingSpotAmountResponseDto {
        return parkingMapper.toParkingSpotAmountResponseDto(parkingService.getNumParkingSpaces())
    }

    /**
     * Gets the currently active reservations
     */
    @Operation(summary = "Returns all active reservations and waiting queue entries")
    @GetMapping("/getActivePersonalReservations")
    fun getActivePersonalReservations(): ParkingSpotReservationGetResponseDto {
        val user = userService.getCurrentUserNotNullable()

        return parkingMapper.toParkingSpotReservationGetResponseDto(
            reservations = parkingService.getActiveReservations(user),
            waitingQueue = parkingService.getActiveWaitingQueue(user)
        )
    }

    @Operation(summary = "Returns the number of reservations for all dates in the range")
    @GetMapping("/reservations/count")
    fun getReservationsBetween(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) startDate: LocalDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) endDate: LocalDate
    ): Map<LocalDate, Long> {
        if (endDate.isBefore(startDate)) {
            throw IllegalArgumentException("End date must be after start date")
        }

        return parkingService.getReservationCountInRange(startDate, endDate)
    }
}