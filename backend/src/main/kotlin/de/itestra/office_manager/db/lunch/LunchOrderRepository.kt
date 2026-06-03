package de.itestra.office_manager.db.lunch

import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.LunchEvent
import de.itestra.office_manager.model.lunch.LunchOrder
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface LunchOrderRepository : JpaRepository<LunchOrder, Long> {
    fun findByEvent(event: LunchEvent): List<LunchOrder>
    fun findByEventAndUser(event: LunchEvent, user: User): LunchOrder?
    fun deleteByEventAndUser(event: LunchEvent, user: User)
}