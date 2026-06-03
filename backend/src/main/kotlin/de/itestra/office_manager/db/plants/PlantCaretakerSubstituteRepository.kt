package de.itestra.office_manager.db.plants

import de.itestra.office_manager.model.plant.PlantCaretakerSubstitute
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import java.time.LocalDate


@Repository
interface PlantCaretakerSubstituteRepository : JpaRepository<PlantCaretakerSubstitute, Long> {
    fun findPlantCaretakerSubstituteById(id: Long): PlantCaretakerSubstitute?
    fun countByPlantIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
        plantId: Long,
        startDate: LocalDate,
        endDate: LocalDate
    ): Int

    fun findAllBySubstitute_IdAndWasAccepted(substituteId: Long, wasAccepted: Boolean): List<PlantCaretakerSubstitute>

    fun findAllByPlant_PrimaryCaretaker_IdAndWasAccepted(caretakerID: Long, wasAccepted: Boolean): List<PlantCaretakerSubstitute>

    @Query("SELECT pcs FROM plant_caretaker_substitute pcs WHERE pcs.plant.id = :plantId AND pcs.wasAccepted = true")
    fun findAcceptedByPlantId(@Param("plantId") plantId: Long): List<PlantCaretakerSubstitute>
}