package de.itestra.office_manager.model.lunch

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.Instant
import java.time.LocalDate
import java.util.*

@Entity(name = "lunch_event")
@Table(name = "lunch_events")
data class LunchEvent(
    @Id @SequenceGenerator(name = "lunch_event_gen", sequenceName = "lunch_events_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "lunch_event_gen")
    val id: Long?,
    
    var date: LocalDate,
    var votingDeadline: Instant,
    var orderDeadline: Instant,
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: LunchEventStatus = LunchEventStatus.VOTING,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winning_restaurant_id", nullable = true)
    var winningRestaurant: Restaurant? = null, // Set when the event is closed
    
    @Column(unique = true, nullable = false)
    var guestToken: String = UUID.randomUUID().toString(), // Unique token for guests to access the event

    @Column(nullable = true)
    var notice: String? = null,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    var creator: User // User who created the lunch event
)