package de.itestra.office_manager.db.parking

import de.itestra.office_manager.model.parking.ParkingSpotReservation
import de.itestra.office_manager.model.parking.ParkingSpotWaitingQueueEntry
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface ParkingSpotWaitingQueueRepository : JpaRepository<ParkingSpotWaitingQueueEntry, Long>{
    fun findByDate(date: LocalDate): List<ParkingSpotWaitingQueueEntry>
    fun findByUserIdAndDateGreaterThanEqual(userId: Long, date: LocalDate): List<ParkingSpotWaitingQueueEntry>
}