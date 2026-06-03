package de.itestra.office_manager.db.room

import de.itestra.office_manager.model.room.Room
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface RoomRepository: JpaRepository<Room, Long> {
    fun findRoomById(id: Long): Room?
    fun deleteRoomById(id: Long): Room?
}