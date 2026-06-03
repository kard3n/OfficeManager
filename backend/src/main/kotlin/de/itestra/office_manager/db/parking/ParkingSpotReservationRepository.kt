package de.itestra.office_manager.db.parking

import de.itestra.office_manager.model.parking.ParkingSpotReservation
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface ParkingSpotReservationRepository : JpaRepository<ParkingSpotReservation, Long>{
    fun countByDate(date: LocalDate): Long
    fun findByDate(date: LocalDate): List<ParkingSpotReservation>
    fun findByUserIdAndDateGreaterThanEqual(userId: Long, date: LocalDate): List<ParkingSpotReservation>
}