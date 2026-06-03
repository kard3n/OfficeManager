package de.itestra.office_manager.db.plants

import de.itestra.office_manager.model.plant.PlantFertilizationEvent
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PlantFertilizationEventRepository : JpaRepository<PlantFertilizationEvent, Long>{
    fun findFirstByPlantIdOrderByIdDesc(plantId: Long): PlantFertilizationEvent?
}