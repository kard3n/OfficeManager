package de.itestra.office_manager.db.lunch

import de.itestra.office_manager.model.lunch.LunchEvent
import de.itestra.office_manager.model.lunch.RestaurantCandidate
import de.itestra.office_manager.model.lunch.Restaurant
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface RestaurantCandidateRepository : JpaRepository<RestaurantCandidate, Long> {
    fun findByEvent(event: LunchEvent): List<RestaurantCandidate>
    fun findByRestaurant(restaurant: Restaurant): List<RestaurantCandidate>
}