package de.itestra.office_manager.model.plant

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import org.hibernate.annotations.OnDelete
import org.hibernate.annotations.OnDeleteAction
import java.time.LocalDate

@Entity(name = "plant_caretaker_substitute")
@Table(
    name = "plant_caretaker_substitutes",
    indexes = [Index(name = "plant_caretaker_substitute_date_index", columnList = "start_date, end_date")]
)
data class PlantCaretakerSubstitute(
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) val id: Long?,
    @OnDelete(action = OnDeleteAction.CASCADE) @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "plant_id",
        nullable = false
    ) val plant: Plant,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "substitute_id", nullable = false) val substitute: User,
    @Column(name = "start_date") val startDate: LocalDate,
    @Column(name = "end_date") val endDate: LocalDate,
    var wasAccepted: Boolean // True if the request for substitution was accepted
)