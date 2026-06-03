package de.itestra.office_manager.model.room

import de.itestra.office_manager.model.User
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import org.hibernate.annotations.OnDelete
import org.hibernate.annotations.OnDeleteAction
import java.time.LocalDate
import java.time.LocalTime

@Entity(name = "room_reservation")
@Table(name = "room_reservations")
data class RoomReservation(
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE) var id: Long?,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false) val user: User,
    @OnDelete(action = OnDeleteAction.CASCADE) @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "room_id",
        nullable = false
    ) val room: Room,
    val date: LocalDate,
    val isWholeDay: Boolean,
    val startTime: LocalTime?,
    val endTime: LocalTime?,
    val bookingReason: String?,
)
