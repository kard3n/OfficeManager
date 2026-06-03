package de.itestra.office_manager.db.room

import de.itestra.office_manager.model.room.Room
import de.itestra.office_manager.model.room.RoomReservation
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface RoomReservationRepository: JpaRepository<RoomReservation, Long> {
    fun findRoomReservationById(id: Long): RoomReservation?
    fun deleteRoomReservationById(id: Long): RoomReservation?
    fun findByDateAndRoomId(date: LocalDate, roomId: Long): List<RoomReservation>
    fun findByDateBetween(startDate: LocalDate, endDate: LocalDate): List<RoomReservation>
    fun findByDateBetweenAndUser_Id(startDate: LocalDate, endDate: LocalDate, userId: Long): List<RoomReservation>
}