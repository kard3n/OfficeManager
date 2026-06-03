package de.itestra.office_manager.controller


import de.itestra.office_manager.dto.room.RoomCreateDto
import de.itestra.office_manager.dto.room.RoomReservationRequestDayDto
import de.itestra.office_manager.dto.room.RoomReservationRequestHourlyDto
import de.itestra.office_manager.dto.room.RoomReservationResponseDto
import de.itestra.office_manager.dto.room.RoomResponseDto
import de.itestra.office_manager.mapper.RoomMapper
import de.itestra.office_manager.service.RoomService
import de.itestra.office_manager.service.UserService
import io.swagger.v3.oas.annotations.Operation
import jakarta.validation.Valid
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.time.LocalDate

@RestController
@RequestMapping("/rooms")
class RoomController(
    private val roomService: RoomService,
    private val userService: UserService,
    private val roomMapper: RoomMapper
) {

    @Operation(summary = "Creates a new room")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PostMapping("/create")
    fun createRoom(@Valid @RequestBody room: RoomCreateDto): RoomResponseDto {
        return roomMapper.toRoomResponseDto(roomService.create(roomMapper.toRoom(room)))
    }

    @Operation(summary = "Gets a room by id")
    @GetMapping("/find/{id}")
    fun getRoom(@PathVariable id: Long): RoomResponseDto {
        val room = roomService.find(id) ?: throw RuntimeException("The room with ID $id does not exist.")

        return roomMapper.toRoomResponseDto(room)
    }

    @Operation(summary = "Returns all rooms")
    @GetMapping("/all")
    fun getRooms(): List<RoomResponseDto> {
        return roomService.findAll().map { roomMapper.toRoomResponseDto(it) }
    }

    @Operation(summary = "Updates a room")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @PutMapping("/update/{id}")
    fun updateRoom(@PathVariable id: Long, @Valid @RequestBody newRoomData: RoomCreateDto): RoomResponseDto {
        val room = roomMapper.toRoom(newRoomData)
        room.id = id
        if (!roomService.exists(id)) {
            throw RuntimeException("The room with name ${newRoomData.name} does not exist.")
        }

        return roomMapper.toRoomResponseDto(roomService.create(room))
    }

    @Operation(summary = "Delete a room by id")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @DeleteMapping("/delete/{id}")
    fun deleteRoom(@PathVariable id: Long): RoomResponseDto {
        val room = roomService.find(id) ?: throw RuntimeException("The room with id $id does not exist.")

        roomService.delete(room)

        return roomMapper.toRoomResponseDto(room)
    }

    @Operation(summary = "Reserve a room for a day")
    @PostMapping("/reservation/daily")
    fun reserveRoomDay(@Valid @RequestBody body: RoomReservationRequestDayDto): RoomReservationResponseDto {
        val user = userService.getCurrentUserNotNullable()

        val reservation =
            roomService.createReservationDay(user, body.roomId, body.date, body.bookingReason).getOrThrow()
        return roomMapper.toRoomReservationResponseDto(reservation)
    }

    @Operation(summary = "Reserve a room on an hourly basis")
    @PostMapping("/reservation/hourly")
    fun reserveRoomByHour(@Valid @RequestBody body: RoomReservationRequestHourlyDto): RoomReservationResponseDto {
        val user = userService.getCurrentUserNotNullable()
        val reservation = roomService.createReservationHourly(
            user,
            roomID = body.roomId,
            date = body.date,
            startTime = body.startTime,
            endTime = body.endTime,
            bookingReason = body.bookingReason
        ).getOrThrow()

        return roomMapper.toRoomReservationResponseDto(reservation)
    }

    @Operation(summary = "Delete a reservation by id")
    @DeleteMapping("/reservation/delete/{id}")
    fun deleteReservationById(@PathVariable id: Long): RoomReservationResponseDto {
        val user = userService.getCurrentUserNotNullable()
        return roomMapper.toRoomReservationResponseDto(roomService.deleteReservationById(user, id).getOrThrow())
    }

    @Operation(summary = "Get reservations in a date range")
    @GetMapping("/reservation/range")
    fun getReservationsInRange(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) startDate: LocalDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) endDate: LocalDate
    ): List<RoomReservationResponseDto> {
        return roomService.getReservationsInRange(startDate, endDate)
            .map { roomReservation -> roomMapper.toRoomReservationResponseDto(roomReservation) }
    }

    @Operation(summary = "Get reservations in a date range for the current user")
    @GetMapping("/reservation/user/range")
    fun getReservationsInRangeByUser(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) startDate: LocalDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) endDate: LocalDate,
    ): List<RoomReservationResponseDto> {
        val user = userService.getCurrentUserNotNullable()
        return roomService.getReservationsInRangeByUser(startDate, endDate, user)
            .map { roomReservation -> roomMapper.toRoomReservationResponseDto(roomReservation) }
    }
}