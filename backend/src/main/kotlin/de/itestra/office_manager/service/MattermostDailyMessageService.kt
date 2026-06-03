package de.itestra.office_manager.service

import de.itestra.office_manager.OfficeManagerConfiguration
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.LocalDate

@Service
class MattermostDailyMessageService(
    private val coffeeMachineService: CoffeeMachineService,
    private val parkingService: ParkingService,
    private val plantService: PlantService,
    private val roomService: RoomService,
    private val translationService: TranslationService,
    private val messageService: MattermostService,
    private val userService: UserService,
    private val officeManagerConfiguration: OfficeManagerConfiguration
) {
    private val logger = LoggerFactory.getLogger(MattermostDailyMessageService::class.java)
    val url = officeManagerConfiguration.frontendUrl + "/"

    fun processDailyMessages() {
        val today = LocalDate.now()
        val messages = mutableMapOf<Long, StringBuilder>()

        logger.info("Starting daily message processing for date: $today")

        try {
            // Coffee Machine Cleaning Tasks
            processCoffeeMachineTasks(today, messages)

            // Parking Reservations
            processParkingReservations(today, messages)

            // Room Reservations
            processRoomReservations(today, messages)

            // Plant Care
            processPlantCare(today, messages)

            // Send all messages
            sendMessages(messages)
        } catch (e: Exception) {
            logger.error("Error processing daily messages", e)
        }
    }

    private fun processCoffeeMachineTasks(today: LocalDate, messages: MutableMap<Long, StringBuilder>) {
        coffeeMachineService.getCleaningTasksInRange(today, today).forEach { task ->
            val userId = task.user.id
            messages.computeIfAbsent(userId) { StringBuilder() }
                .append(translationService.translate("mattermost.cleaning.coffee.dailyMessage", task.user, url))
        }
    }

    private fun processParkingReservations(today: LocalDate, messages: MutableMap<Long, StringBuilder>) {
        parkingService.getReservationsForDate(today).forEach { reservation ->
            try {
                val userId = reservation.user.id
                messages.computeIfAbsent(userId) { StringBuilder() }
                    .append(
                        translationService.translate(
                            "mattermost.parking.dailyMessage",
                            reservation.user,
                            url
                        )
                    )
            } catch (e: Exception) {
                logger.error("Error processing parking reservation for user ${reservation.user.id}", e)
            }
        }
    }

    private fun processRoomReservations(today: LocalDate, messages: MutableMap<Long, StringBuilder>) {
        roomService.getReservationsInRange(today, today).forEach { reservation ->
            try {
                val userId = reservation.user.id
                val message = if (reservation.isWholeDay) {
                    translationService.translate(
                        "mattermost.room.wholeDay.dailyMessage",
                        reservation.user, reservation.room.name,
                        url
                    )
                } else {
                    translationService.translate(
                        "mattermost.room.timeslot.dailyMessage",
                        reservation.user,
                        reservation.room.name,
                        reservation.startTime!!,
                        reservation.endTime!!,
                        url
                    )
                }

                messages.computeIfAbsent(userId) { StringBuilder() }
                    .append(message)
            } catch (e: Exception) {
                logger.error("Error processing room reservation for user ${reservation.user.id}", e)
            }
        }
    }

    private fun processPlantCare(today: LocalDate, messages: MutableMap<Long, StringBuilder>) {
        plantService.getPlants().forEach { plant ->
            try {
                val userId = plant.primaryCaretaker.id
                val daysSinceLastWatering = today.toEpochDay() - plant.lastWatered.toEpochDay()
                val daysSinceLastFertilization = today.toEpochDay() - plant.lastFertilized.toEpochDay()

                if (daysSinceLastWatering >= plant.wateringIntervalDays) {
                    messages.computeIfAbsent(userId) { StringBuilder() }
                        .append(
                            translationService.translate(
                                "mattermost.plant.watering.dailyMessage",
                                plant.primaryCaretaker,
                                plant.name,
                                plant.location,
                                url
                            )
                        )
                    plantService.getSubstituteByPlantId(plant.id!!).forEach() { sub ->
                        if (today <= sub.endDate && today >= sub.startDate) {
                            messages.computeIfAbsent(sub.substitute.id) { StringBuilder() }
                                .append(
                                    translationService.translate(
                                        "mattermost.plant.watering.dailyMessage",
                                        sub.substitute,
                                        plant.name,
                                        plant.location,
                                        url
                                    )
                                )
                        }
                    }

                }

                if (daysSinceLastFertilization >= plant.fertilizationIntervalDays) {
                    messages.computeIfAbsent(userId) { StringBuilder() }
                        .append(
                            translationService.translate(
                                "mattermost.plant.fertilization.dailyMessage",
                                plant.primaryCaretaker,
                                plant.name,
                                plant.location,
                                url
                            )
                        )
                    plantService.getSubstituteByPlantId(plant.id!!).forEach() { sub ->
                        if (today <= sub.endDate && today >= sub.startDate) {
                            messages.computeIfAbsent(sub.substitute.id) { StringBuilder() }
                                .append(
                                    translationService.translate(
                                        "mattermost.plant.fertilization.dailyMessage",
                                        sub.substitute,
                                        plant.name,
                                        plant.location,
                                        url
                                    )
                                )
                        }
                    }
                }
            } catch (e: Exception) {
                logger.error("Error processing plant care for plant ${plant.id}", e)
            }
        }
    }

    private fun sendMessages(messages: Map<Long, StringBuilder>) {
        messages.forEach { (userId, messageBuilder) ->
            try {
                val user = userService.getUserById(userId)!!
                val finalMessage =
                    translationService.translate("mattermost.dailyMessage", user, url) +
                            messageBuilder.toString()

                messageService.sendDirectMessage(user, finalMessage)
                logger.info("Sent message to user $userId")
            } catch (e: Exception) {
                logger.error("Error sending message to user $userId", e)
            }
        }
    }
}