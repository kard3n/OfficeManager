package de.itestra.office_manager.db.coffee_machine

import de.itestra.office_manager.model.coffee_machine.CleaningTask
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.time.LocalDate

@Repository
interface CleaningTaskRepository : JpaRepository<CleaningTask, LocalDate>{
    fun findByDate(date: LocalDate): CleaningTask?
    fun findByDateBetween(startDate: LocalDate, endDate: LocalDate): List<CleaningTask>
    fun deleteByDateBefore(date: LocalDate)
    fun deleteByDateBetween(startDate: LocalDate, endDate: LocalDate)
}