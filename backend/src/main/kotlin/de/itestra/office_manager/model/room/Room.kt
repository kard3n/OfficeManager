package de.itestra.office_manager.model.room

import jakarta.persistence.*

@Entity(name = "room")
@Table(name = "rooms")
data class Room(
    @Id @SequenceGenerator(name = "room_gen", sequenceName = "rooms_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "room_gen") var id: Long?,
    val name: String,
    val location: String,
    val capacity: Int,
    @Enumerated(EnumType.STRING)
    val type: RoomType,
)
