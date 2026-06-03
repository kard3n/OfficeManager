package de.itestra.office_manager.model.parking

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.LocalDate

@Entity(name = "parking_reservation")
@Table(name = "parking_reservations", indexes = [Index(name = "parking_date_index", columnList = "date")])
data class ParkingSpotReservation(
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false) val user: User,
    @Column(name = "date", nullable = false)  val date: LocalDate,
    @Id @SequenceGenerator(name = "parking_reservation_gen", sequenceName = "parking_reservations_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "parking_reservation_gen") val id: Long?,
)
