package de.itestra.office_manager.model.coffee_machine

import de.itestra.office_manager.model.User
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.ManyToOne
import jakarta.persistence.Table
import java.time.LocalDate

@Entity(name = "cleaning_task")
@Table(name = "cleaning_tasks")
data class CleaningTask(
    @Id
    val date : LocalDate,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "cleaner", nullable = false
    ) var user: User,
)
