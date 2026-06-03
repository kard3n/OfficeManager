package de.itestra.office_manager.mapper

import de.itestra.office_manager.TestUtils
import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.coffee_machine.CleaningTask
import de.itestra.office_manager.model.coffee_machine.SwitchingRequest
import java.time.LocalDate
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

class CoffeeMachineMapperTest {
    lateinit var coffeeMachineMapper: CoffeeMachineMapper
    lateinit var user: User

    @BeforeTest
    fun setUp() {
        this.coffeeMachineMapper = CoffeeMachineMapper()
        this.user = TestUtils.generateRandomUser()
    }

    @Test
    fun testToCleaningTaskResponseDto() {
        val date = LocalDate.of(2025, 1, 1)
        val inputTask: CleaningTask = CleaningTask(
            date = date,
            user = user
        )

        val result = coffeeMachineMapper.toCleaningTaskResponseDto(inputTask)
        assertEquals(date, result.date)
        assertEquals(user.id, result.userId)
    }

    @Test
    fun testToSwitchingRequestResponseDto(){
        val offeredTask = CleaningTask(
            date = LocalDate.of(2025, 1, 1),
            user = TestUtils.generateRandomUser(),
        )
        val requestedTask = CleaningTask(
            date = LocalDate.of(2026, 1, 2),
            user = TestUtils.generateRandomUser(),
        )

        val request: SwitchingRequest = SwitchingRequest(
            id = 12,
            offeredTask,
            requestedTask
        )
        val result = coffeeMachineMapper.toSwitchingRequestResponseDto(request)
        assertEquals(offeredTask.date, result.offeredTask.date)
        assertEquals(offeredTask.user.id, result.offeredTask.userId)

        assertEquals(requestedTask.date, result.requestedTask.date)
        assertEquals(requestedTask.user.id, result.requestedTask.userId)

        assertEquals(request.id, result.id)
    }
}
