package de.itestra.office_manager.model.parking

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.LocalDate



@Entity(name = "parking_waiting_queue_entry")
@Table(name = "parking_waiting_queues", indexes = [Index(name = "parking_waiting_queue_date_index", columnList = "date")])
data class ParkingSpotWaitingQueueEntry(
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false) val user: User,
    @Column(name = "date", nullable = false)  val date: LocalDate,
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) val id: Long?
)
