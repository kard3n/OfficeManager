package de.itestra.office_manager.service

import de.itestra.office_manager.db.UserRepository
import de.itestra.office_manager.db.coffee_machine.CleaningTaskRepository
import de.itestra.office_manager.db.coffee_machine.SwitchingRequestRepository
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.coffee_machine.CleaningTask
import de.itestra.office_manager.model.coffee_machine.SwitchingRequest
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.time.DayOfWeek
import java.time.LocalDate

@Component
class CoffeeMachineService(
    private val cleaningTaskRepository: CleaningTaskRepository,
    private val userRepository: UserRepository,
    private val switchingRequestRepository: SwitchingRequestRepository
) {
    private val logger = LoggerFactory.getLogger(this::class.java)

    fun getCleaningTasksInRange(startDate: LocalDate, endDate: LocalDate): List<CleaningTask> {
        return cleaningTaskRepository.findByDateBetween(startDate, endDate)
    }

    /**
     * Creates tasks in the given time range. Days which already contain a task are ignored
     */
    fun createTasks(startDate: LocalDate, endDate: LocalDate, excludeDays: List<DayOfWeek>) {
        logger.info("Creating tasks for all days between $startDate and $endDate that do not have an assigned task yet.")
        if (startDate.isAfter(endDate)) {
            logger.info("Could not create tasks: start date is after end date.")
            return
        }

        var coffeeDrinkers = userRepository.findByDrinksCoffee(drinksCoffee = true).toMutableList()
        if (coffeeDrinkers.isEmpty()) return


        var currentDay = startDate

        while (!currentDay.isAfter(endDate)) {

            if (currentDay.dayOfWeek !in excludeDays) {
                // Refill list if empty
                if (coffeeDrinkers.isEmpty()) {
                    coffeeDrinkers = userRepository.findByDrinksCoffee(drinksCoffee = true).toMutableList()
                }

                val taskExists = cleaningTaskRepository.existsById(currentDay)

                if (!taskExists) {

                    val currentUser = coffeeDrinkers.random()
                    cleaningTaskRepository.save(CleaningTask(date = currentDay, user = currentUser))

                    coffeeDrinkers.remove(currentUser)
                }
            }
            currentDay = currentDay.plusDays(1)
        }

        logger.info("Created tasks for all taskless days between $startDate and $endDate")
    }

    /**
     * Recalculates the cleaning tasks in the given timeframe
     * @param startDate The beginning of the date range
     * @param endDate Then end of the date range
     * @param excludeDays The days of the week that no new tasks are to be generated for
     */
    @Transactional
    fun recalculateTasksBetween(startDate: LocalDate, endDate: LocalDate, excludeDays: List<DayOfWeek>) {
        if (startDate.isAfter(endDate)) {
            logger.info("Could not delete tasks: start date is after end date.")
            return
        }
        this.cleaningTaskRepository.deleteByDateBetween(startDate, endDate)
        this.createTasks(startDate, endDate, excludeDays)
    }

    /**
     * Creates a coffee machine cleaning switching request
     * @param offeredDate The cleaning date the requester currently has assigned
     * @param requestedDate The cleaning date the requester wants to switch to
     * @param requestingUser The user who is requesting the change
     */
    fun createSwitchingRequest(
        offeredDate: LocalDate, requestedDate: LocalDate, requestingUser: User
    ): Result<SwitchingRequest> {
        val taskForOfferedDate = cleaningTaskRepository.findByDate(offeredDate)
        val taskForRequestedDate = cleaningTaskRepository.findByDate(requestedDate)

        if (taskForOfferedDate == null || taskForRequestedDate == null) {
            return Result.failure(RuntimeException("No task exists for one of the requested dates."))
        } else if (taskForOfferedDate.user != requestingUser) {
            return Result.failure(RuntimeException("The requesting user user does not belong to the offered task."))
        }
        else if (taskForOfferedDate.date.isEqual(taskForRequestedDate.date)) {
            return Result.failure(RuntimeException("Can't switch for identical dates."))
        }
        else if (taskForOfferedDate.user.id == taskForRequestedDate.user.id) {
            return Result.failure(RuntimeException("Can't switch with yourself."))
        }

        logger.info("Created a switching request for $offeredDate and $requestedDate. Requesting user: ${requestingUser.id}")
        return Result.success(switchingRequestRepository.save(
            SwitchingRequest(
                id = null, offeredTask = taskForOfferedDate, requestedTask = taskForRequestedDate
            )
        ))
    }

    /**
     * Accept a coffee machine cleaning switching request
     * @param id The ID of the switch being accepted
     * @param acceptingUser The user who is accepting the switch
     */
    fun acceptSwitchingRequest(
        id: Long, acceptingUser: User
    ): SwitchingRequest {
        val request = switchingRequestRepository.findSwitchingRequestById(id)
        if (request == null) {
            throw RuntimeException("There is no such request!")
        }

        if (request.requestedTask.user.id != acceptingUser.id) {
            throw RuntimeException("Wrong user.")
        }

        // Check if both dates are still valid
        // Date the acceptor is giving away
        val givenDate = cleaningTaskRepository.findByDate(request.requestedTask.date)
        // Date the acceptor is taking
        val acceptedDate = cleaningTaskRepository.findByDate(request.offeredTask.date)
        if (givenDate == null || acceptedDate == null) {
            throw RuntimeException("No task exists for one of the requested dated.")
        }

        // Make the switch
        givenDate.user = acceptedDate.user
        acceptedDate.user = acceptingUser
        cleaningTaskRepository.save(givenDate)
        cleaningTaskRepository.save(acceptedDate)


        // Request is valid. Delete all switch requests involving either date
        for(date in arrayOf(request.requestedTask.date, request.offeredTask.date)) {
            switchingRequestRepository.deleteAllByRequestedTaskDate(date)
            switchingRequestRepository.deleteAllByOfferedTaskDate(date)
        }

        return request
    }

    /**
     * Returns all switching requests the given user is involved in
     */
    fun getSwitchingRequestsForUser(user: User): List<SwitchingRequest> {
        return switchingRequestRepository.findAllByOfferedTaskUserOrRequestedTaskUser(user, user)
    }

    /**
     * Reject a coffee machine cleaning switching request
     * @param id The ID of the switch being accepted
     * @param rejectingUser The user who is accepting the switch
     */
    fun rejectSwitchingRequest(
        id: Long, rejectingUser: User
    ): SwitchingRequest {
        val request = switchingRequestRepository.findSwitchingRequestById(id)
        if (request == null) {
            throw RuntimeException("There is no such request!")
        }

        if (!(request.requestedTask.user.id == rejectingUser.id ||request.offeredTask.user.id == rejectingUser.id)) {
            logger.info("Detected user rejecting a switching request using invalid data. Request ID: $id, rejecting user: ${rejectingUser.id} ")
            throw RuntimeException("Wrong user.")
        }

        switchingRequestRepository.delete(request)

        return request
    }

    /**
     * Deletes all tasks older than the given date
     */
    fun deleteTasksBefore(date: LocalDate) {
        cleaningTaskRepository.deleteByDateBefore(date)
    }
}