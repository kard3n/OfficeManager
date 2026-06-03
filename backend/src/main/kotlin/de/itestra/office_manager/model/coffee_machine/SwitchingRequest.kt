package de.itestra.office_manager.model.coffee_machine

import jakarta.persistence.*

/**
 * Contains a request for switching coffee machine cleaning
 * @param offeredTask: the task the requester of the switch want to give to the acceptor
 * @param requestedTask: the task the requestor want to switch to
 */
@Entity(name = "switching_request")
@Table(name = "switching_requests")
data class SwitchingRequest(
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) val id: Long?,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "offered_task", nullable = false
    ) val offeredTask: CleaningTask,
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(
        name = "requested_task", nullable = false
    ) val requestedTask: CleaningTask
)