package de.itestra.office_manager.model.plant

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.LocalDate

@Entity(name = "plant")
@Table(name = "plants")
data class Plant(
    @Id @SequenceGenerator(name = "plant_gen", sequenceName = "plants_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "plant_gen")  val id: Long?,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "primary_caretaker_id", nullable = false
    ) var primaryCaretaker: User,
    var name: String, // Name of the plant
    var location: String, // Location of the plant
    var lastWatered: LocalDate, // Day at which the plant was last watered
    var lastFertilized: LocalDate, // Day at which the plant was last fertilized
    var wateringIntervalDays: Int, // Interval in days for watering the plant
    var fertilizationIntervalDays: Int, // Interval in days for watering the plant
)
