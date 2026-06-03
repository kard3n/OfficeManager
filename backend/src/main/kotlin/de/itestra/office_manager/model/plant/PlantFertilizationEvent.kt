package de.itestra.office_manager.model.plant

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import org.hibernate.annotations.OnDelete
import org.hibernate.annotations.OnDeleteAction
import java.time.LocalDate

@Entity(name = "plant_fertilization_event")
@Table(name = "plant_fertilization_events")
data class PlantFertilizationEvent(
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) val id: Long?,
    @OnDelete(action = OnDeleteAction.CASCADE) @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "plant_id",
        nullable = false
    ) val plant: Plant,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false) val user: User,
    val date: LocalDate,
)
