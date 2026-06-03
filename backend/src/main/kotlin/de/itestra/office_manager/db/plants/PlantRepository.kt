package de.itestra.office_manager.db.plants

import de.itestra.office_manager.model.plant.Plant
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PlantRepository : JpaRepository<Plant, Long>{
    fun findPlantById(id: Long): Plant?
}