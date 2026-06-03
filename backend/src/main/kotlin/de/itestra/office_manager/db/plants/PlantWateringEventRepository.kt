package de.itestra.office_manager.db.plants

import de.itestra.office_manager.model.plant.PlantWateringEvent
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PlantWateringEventRepository : JpaRepository<PlantWateringEvent, Long>{
    fun findFirstByPlantIdOrderByIdDesc(plantId: Long): PlantWateringEvent?
}