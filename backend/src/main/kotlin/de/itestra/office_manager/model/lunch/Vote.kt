package de.itestra.office_manager.model.lunch

import de.itestra.office_manager.model.User
import jakarta.persistence.*

@Entity(name = "lunch_vote")
@Table(name = "lunch_votes", uniqueConstraints = [UniqueConstraint(columnNames = ["event_id", "user_id"])])
data class Vote(
    @Id @SequenceGenerator(name = "vote_gen", sequenceName = "votes_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "vote_gen")
    val id: Long?,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    var event: LunchEvent,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    var candidate: RestaurantCandidate,
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    var user: User
)