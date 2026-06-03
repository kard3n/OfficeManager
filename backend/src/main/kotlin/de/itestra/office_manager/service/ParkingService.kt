package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.db.parking.ParkingSpotReservationRepository
import de.itestra.office_manager.db.parking.ParkingSpotWaitingQueueRepository
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.LocalDate
import java.util.stream.Stream
import kotlin.jvm.optionals.getOrNull

/**
 * Service for managing parking spot reservations, including the waiting queue
 */
@Service
class ParkingService(
    private val parkingSpotReservationRepository: ParkingSpotReservationRepository,
    private val parkingSpotWaitingQueueRepository: ParkingSpotWaitingQueueRepository,
    private val configuration: OfficeManagerConfiguration,
    private var mattermostService: MattermostService,
    private val translationService: TranslationService
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    /**
     * Creates a new reservation if possible
     */
    fun createReservation(reservation: ParkingSpotReservation): Result<ParkingSpotReservation> {
        if (countReservationsForDate(reservation.date) < configuration.numParkingSpaces) {
            logger.info("Creating reservation for date ${reservation.date} and user ${reservation.user}.")
            return Result.success(parkingSpotReservationRepository.save(reservation))
        }
        logger.info("Could not create reservation: all spots are full.")
        return Result.failure(RuntimeException("All parking spots are full."))
    }

    fun createWaitingListEntry(entry: ParkingSpotWaitingQueueEntry): ParkingSpotWaitingQueueEntry {
        logger.info("Waiting list entry created for user ${entry.user} for date ${entry.date}.")
        return parkingSpotWaitingQueueRepository.save(entry)
    }

    fun getReservationsForDate(date: LocalDate): List<ParkingSpotReservation> {
        return parkingSpotReservationRepository.findByDate(date)
    }

    fun getWaitingQueueForDate(date: LocalDate): List<ParkingSpotWaitingQueueEntry> {
        return parkingSpotWaitingQueueRepository.findByDate(date)
    }

    private fun countReservationsForDate(date: LocalDate): Long {
        return parkingSpotReservationRepository.countByDate(date)
    }

    /**
     * Deletes a reservation by its ID.
     * When the waiting queue is not empty, the first one becomes a reservation
     */
    fun deleteReservation(reservationId: Long): Result<ParkingSpotReservation> {
        val reservation = parkingSpotReservationRepository.findById(reservationId)
        if (reservation.isPresent) {
            // See if a waiting queue entry exists, if it does make it a reservation
            val waitingQueue = parkingSpotWaitingQueueRepository.findByDate(reservation.get().date)
            if (waitingQueue.isNotEmpty()) {
                // Save entry as reservation
                val newReservation = waitingQueue.first()
                val messageTxt = translationService.translate("mattermost.parking.resevationMoveUp", newReservation.user, newReservation.date, configuration.frontendUrl)

                try {
                    mattermostService.sendDirectMessage(newReservation.user, messageTxt)
                } catch (e: Exception) {
                    logger.error("Unable to send mattermostmessage", e)
                }

                parkingSpotReservationRepository.save(
                    ParkingSpotReservation(
                        user = newReservation.user,
                        date = newReservation.date,
                        id = null
                    )
                )

                // Delete entry
                parkingSpotWaitingQueueRepository.delete(newReservation)
            }

            parkingSpotReservationRepository.deleteById(reservationId)
            logger.info("Reservation $reservationId for date ${reservation.get().date} and user ${reservation.get().user.id} has been deleted.")
            return Result.success(reservation.getOrNull()!!)
        }
        logger.info("Reservation $reservationId could not be deleted: does not exist.")
        return Result.failure(RuntimeException("Reservation did not exist."))
    }

    /**
     * Deletes a reservation by its ID
     */
    fun deleteWaitingQueueEntry(entryId: Long): Result<ParkingSpotWaitingQueueEntry> {
        val entry = parkingSpotWaitingQueueRepository.findById(entryId)
        if (entry.isPresent) {
            parkingSpotWaitingQueueRepository.deleteById(entryId)
            logger.info("Waiting queue entry $entryId has been deleted.")
            return Result.success(entry.getOrNull()!!)
        }
        logger.info("Waiting queue entry $entryId could not be deleted as it does not exist.")
        return Result.failure(RuntimeException("Waiting queue entry did not exist."))
    }

    /**
     * Gets the number of parking spaces
     */
    fun getNumParkingSpaces(): Int {
        return configuration.numParkingSpaces
    }

    /**
     * Gets all currently active reservations for a user
     */
    fun getActiveReservations(user: User): List<ParkingSpotReservation> {
        return parkingSpotReservationRepository.findByUserIdAndDateGreaterThanEqual(user.id, date = LocalDate.now())
    }

    /**
     * Gets all currently active reservations for a user
     */
    fun getActiveWaitingQueue(user: User): List<ParkingSpotWaitingQueueEntry> {
        return parkingSpotWaitingQueueRepository.findByUserIdAndDateGreaterThanEqual(user.id, date = LocalDate.now())
    }

    fun getReservationCountInRange(startDate: LocalDate, endDate: LocalDate): Map<LocalDate, Long> {
        val result = HashMap<LocalDate, Long>()

        val dates: Stream<LocalDate> = startDate.datesUntil(endDate.plusDays(1))

        for (date in dates) {
            result[date] = parkingSpotReservationRepository.countByDate(date)
        }

        return result
    }
}