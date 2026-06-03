package de.itestra.office_manager.db.lunch

import de.itestra.office_manager.model.lunch.LunchEvent
import de.itestra.office_manager.model.lunch.LunchEventStatus
import de.itestra.office_manager.model.lunch.Restaurant
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.Instant
import java.time.LocalDate

@Repository
interface LunchEventRepository : JpaRepository<LunchEvent, Long> {
    fun findByStatus(status: LunchEventStatus): List<LunchEvent>
    fun findByStatusAndVotingDeadlineLessThan(status: LunchEventStatus, deadline: Instant): List<LunchEvent>
    fun findByStatusAndOrderDeadlineLessThan(status: LunchEventStatus, deadline: Instant): List<LunchEvent>
    fun findByGuestToken(token: String): LunchEvent?
    fun findByDateBetween(startDate: LocalDate, endDate: LocalDate): List<LunchEvent>
    fun findByStatusNotAndDateBefore(status: LunchEventStatus, date: LocalDate): List<LunchEvent>
    fun findByWinningRestaurant(restaurant: Restaurant): List<LunchEvent>
    fun findByWinningRestaurantAndStatusIn(restaurant: Restaurant, statuses: List<LunchEventStatus>): List<LunchEvent>
}