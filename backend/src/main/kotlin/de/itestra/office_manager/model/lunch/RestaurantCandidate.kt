package de.itestra.office_manager.model.lunch

import jakarta.persistence.*

/**
 * Represents a candidate restaurant for a lunch event.
 */
@Entity(name = "restaurant_candidate")
@Table(name = "restaurant_candidates", uniqueConstraints = [UniqueConstraint(columnNames = ["event_id", "restaurant_id"])])
data class RestaurantCandidate(
    @Id @SequenceGenerator(name = "restaurant_candidate_gen", sequenceName = "restaurant_candidates_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "restaurant_candidate_gen")
    val id: Long?,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    var event: LunchEvent, // The lunch event this candidate belongs to
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    var restaurant: Restaurant // The restaurant being proposed as a candidate
)