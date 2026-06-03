package de.itestra.office_manager.model.plant

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import org.hibernate.annotations.OnDelete
import org.hibernate.annotations.OnDeleteAction
import java.time.LocalDate

@Entity(name = "plant_watering_event")
@Table(name = "plant_watering_events")
data class PlantWateringEvent(
    // A user could water the same plant more than once per day, so we need a unique ID here
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) val id: Long?,
    @OnDelete(action = OnDeleteAction.CASCADE) @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "plant_id",
        nullable = false
    ) val plant: Plant,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false) val user: User,
    val date: LocalDate,
)
