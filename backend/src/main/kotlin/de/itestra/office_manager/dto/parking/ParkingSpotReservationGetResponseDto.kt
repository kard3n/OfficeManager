package de.itestra.office_manager.dto.parking


data class ParkingSpotReservationGetResponseDto(
    val reservations: List<ParkingSpotEntryDto>,
    val waitingQueue: List<ParkingSpotEntryDto>
)