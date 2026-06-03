package de.itestra.office_manager.db.coffee_machine

import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.coffee_machine.SwitchingRequest
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface SwitchingRequestRepository : JpaRepository<SwitchingRequest, Long> {
    fun findSwitchingRequestById(id: Long): SwitchingRequest?
    fun deleteAllByOfferedTaskDate(offeredDate: LocalDate)
    fun deleteAllByRequestedTaskDate(requestedDate: LocalDate)
    fun findAllByOfferedTaskUserOrRequestedTaskUser(userOffered: User, userRequested: User): List<SwitchingRequest>
}