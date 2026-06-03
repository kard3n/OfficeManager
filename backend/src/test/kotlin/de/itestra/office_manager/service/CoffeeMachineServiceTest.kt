package de.itestra.office_manager.service

import de.itestra.office_manager.TestUtils
import de.itestra.office_manager.db.UserRepository
import de.itestra.office_manager.db.coffee_machine.CleaningTaskRepository
import de.itestra.office_manager.db.coffee_machine.SwitchingRequestRepository
import de.itestra.office_manager.model.coffee_machine.CleaningTask
import de.itestra.office_manager.model.coffee_machine.SwitchingRequest
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import io.mockk.verifyOrder
import java.time.DayOfWeek
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class CoffeeMachineServiceTest {
    lateinit var coffeeMachineService: CoffeeMachineService
    lateinit var cleaningTaskRepository: CleaningTaskRepository
    lateinit var userRepository: UserRepository
    lateinit var switchingRequestRepository: SwitchingRequestRepository

    @BeforeTest
    fun setup() {
        userRepository = mockk()
        cleaningTaskRepository = mockk()
        switchingRequestRepository = mockk()
        coffeeMachineService = CoffeeMachineService(
            cleaningTaskRepository, userRepository, switchingRequestRepository
        )
    }

    @Test
    fun testCreateTasksSufficientForWeek() {
        val userList = listOf(
            TestUtils.generateRandomUser(),
            TestUtils.generateRandomUser(),
            TestUtils.generateRandomUser(),
            TestUtils.generateRandomUser()
        )
        val startDate = LocalDate.of(2025, 12, 15)
        val endDate = startDate.plusDays(3)

        every { userRepository.findByDrinksCoffee(true) } returns userList
        every { cleaningTaskRepository.save(any()) } returns CleaningTask(
            date = LocalDate.now(), user = TestUtils.generateRandomUser()
        )
        every { cleaningTaskRepository.existsById(any()) } returns false

        coffeeMachineService.createTasks(startDate, endDate, listOf(DayOfWeek.WEDNESDAY))

        verify(exactly = 1) { userRepository.findByDrinksCoffee(drinksCoffee = true) }
        verify(exactly = 3) { cleaningTaskRepository.save(any()) }
    }

    @Test
    fun testCreateTasksInsufficientForWeek() {
        val userList = listOf(
            TestUtils.generateRandomUser(),
            TestUtils.generateRandomUser(),
        )
        val startDate = LocalDate.of(2025, 12, 15)
        val endDate = startDate.plusDays(3)

        every { userRepository.findByDrinksCoffee(true) } returns userList
        every { cleaningTaskRepository.save(any()) } returns CleaningTask(
            date = LocalDate.now(), user = TestUtils.generateRandomUser()
        )
        every { cleaningTaskRepository.existsById(any()) } returns false

        coffeeMachineService.createTasks(startDate, endDate, listOf(DayOfWeek.WEDNESDAY))

        verify(exactly = 2) { userRepository.findByDrinksCoffee(drinksCoffee = true) }
        verify(exactly = 3) { cleaningTaskRepository.save(any()) }
    }

    @Test
    fun testCreateSwitchingTestSuccess() {
        val offeredDate = LocalDate.of(2025, 1, 1)
        val requestedDate = LocalDate.of(2025, 1, 2)
        val requestingUser = TestUtils.generateRandomUser()
        val requestedUser = TestUtils.generateRandomUser()


        every { cleaningTaskRepository.findByDate(offeredDate) } returns CleaningTask(offeredDate, requestingUser)
        every { cleaningTaskRepository.findByDate(requestedDate) } returns CleaningTask(
            requestedDate,
            requestedUser
        )

        val createdSwitchingRequest = SwitchingRequest(
            id = 12,
            offeredTask = CleaningTask(
                date = offeredDate,
                user = requestingUser
            ),
            requestedTask = CleaningTask(
                date = requestedDate,
                user = requestedUser
            )
        )
        every { switchingRequestRepository.save(any()) } returns createdSwitchingRequest

        val result = coffeeMachineService.createSwitchingRequest(offeredDate, requestedDate, requestingUser)

        assert(result.isSuccess)
        assertEquals(createdSwitchingRequest, result.getOrThrow())

        verifyOrder {
            cleaningTaskRepository.findByDate(offeredDate)
            cleaningTaskRepository.findByDate(requestedDate)
            switchingRequestRepository.save(any())

        }

    }

    @Test
    fun testCreateSwitchingTestNonexistingTask() {
        val offeredDate = LocalDate.of(2025, 1, 1)
        val requestedDate = LocalDate.of(2025, 1, 2)
        val requestingUser = TestUtils.generateRandomUser()


        every { cleaningTaskRepository.findByDate(offeredDate) } returns CleaningTask(offeredDate, requestingUser)
        every { cleaningTaskRepository.findByDate(requestedDate) } returns null


        val result = coffeeMachineService.createSwitchingRequest(offeredDate, requestedDate, requestingUser)

        assert(result.isFailure)
        assertEquals(result.exceptionOrNull()?.message, "No task exists for one of the requested dates.")

        verifyOrder {
            cleaningTaskRepository.findByDate(offeredDate)
            cleaningTaskRepository.findByDate(requestedDate)
        }

    }

    @Test
    fun testCreateSwitchingTestMismatchedUser() {
        val offeredDate = LocalDate.of(2025, 1, 1)
        val requestedDate = LocalDate.of(2025, 1, 2)
        val requestingUser = TestUtils.generateRandomUser()
        val requestedUser = TestUtils.generateRandomUser()


        every { cleaningTaskRepository.findByDate(offeredDate) } returns CleaningTask(
            offeredDate,
            TestUtils.generateRandomUser()
        )
        every { cleaningTaskRepository.findByDate(requestedDate) } returns CleaningTask(
            requestedDate,
            requestedUser
        )


        val result = coffeeMachineService.createSwitchingRequest(offeredDate, requestedDate, requestingUser)

        assert(result.isFailure)
        assertEquals(result.exceptionOrNull()?.message, "The requesting user user does not belong to the offered task.")


        verifyOrder {
            cleaningTaskRepository.findByDate(offeredDate)
            cleaningTaskRepository.findByDate(requestedDate)

        }

    }

    @Test
    fun testAcceptSwitchingRequest() {
        val offeredDate = LocalDate.of(2025, 1, 1)
        val requestedDate = LocalDate.of(2025, 1, 2)
        val requestingUser = TestUtils.generateRandomUser()
        val requestedUser = TestUtils.generateRandomUser()

        val request = SwitchingRequest(
            id = 12,
            offeredTask = CleaningTask(
                date = offeredDate,
                user = requestingUser
            ),
            requestedTask = CleaningTask(
                date = requestedDate,
                user = requestedUser
            )
        )

        every { switchingRequestRepository.findSwitchingRequestById(12) } returns request
        every { cleaningTaskRepository.findByDate(requestedDate) } returns request.requestedTask
        every { cleaningTaskRepository.findByDate(offeredDate) } returns request.offeredTask

        every { cleaningTaskRepository.save(request.requestedTask) } returns CleaningTask(
            date = requestedDate,
            user = requestedUser
        )

        every { cleaningTaskRepository.save(request.offeredTask) } returns CleaningTask(
            date = offeredDate,
            user = requestingUser
        )


        every { switchingRequestRepository.deleteAllByRequestedTaskDate(any()) } returns Unit
        every { switchingRequestRepository.deleteAllByOfferedTaskDate(any()) } returns Unit

        val result = coffeeMachineService.acceptSwitchingRequest(12, requestedUser)
        assertEquals(request, result)

        verifyOrder {
            switchingRequestRepository.findSwitchingRequestById(12)
            cleaningTaskRepository.findByDate(requestedDate)
            cleaningTaskRepository.findByDate(offeredDate)
            cleaningTaskRepository.save(request.requestedTask)
            cleaningTaskRepository.save(request.offeredTask)
            switchingRequestRepository.deleteAllByRequestedTaskDate(any())
            switchingRequestRepository.deleteAllByOfferedTaskDate(any())
        }

    }
}