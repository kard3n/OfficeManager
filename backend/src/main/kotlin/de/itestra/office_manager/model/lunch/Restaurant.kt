package de.itestra.office_manager.model.lunch

import jakarta.persistence.*

@Entity(name = "restaurant")
@Table(name = "restaurants")
data class Restaurant(
    @Id @SequenceGenerator(name = "restaurant_gen", sequenceName = "restaurants_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "restaurant_gen")
    val id: Long?,
    
    var name: String,
    var category: String,
    var menuUrl: String? , // optional, as some restaurants might not have an online menu
    var icon: String
)