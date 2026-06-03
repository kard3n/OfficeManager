package de.itestra.office_manager.model.lunch

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.Instant

@Entity(name = "lunch_order")
@Table(name = "lunch_orders")
data class LunchOrder(
    @Id @SequenceGenerator(name = "lunch_order_gen", sequenceName = "lunch_orders_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "lunch_order_gen")
    val id: Long?,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    var event: LunchEvent,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true)
    var user: User? = null, // Null for guest orders
    
    @Column(nullable = true)
    var guestName: String? = null, // Name of the guest if user is null
    
    @Column(nullable = false)
    var orderItem: String, // The actual order item (e.g., "Pizza Margherita")
    
    var createdAt: Instant = Instant.now()
)