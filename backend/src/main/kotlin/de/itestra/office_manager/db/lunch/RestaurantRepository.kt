package de.itestra.office_manager.db.lunch

import de.itestra.office_manager.model.lunch.Restaurant
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface RestaurantRepository : JpaRepository<Restaurant, Long> {
    fun findByNameContainingIgnoreCase(name: String): List<Restaurant>
    fun findByName(name: String): Restaurant?

}