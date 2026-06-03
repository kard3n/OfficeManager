package de.itestra.office_manager.model.report

import de.itestra.office_manager.model.User
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity(name = "report")
@Table(name = "reports")
data class Report(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long?,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    val item: ReportItem, //report item

    @Column(nullable = true)
    val description: String? = null, //description of the report (if available)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ReportStatus = ReportStatus.OPEN, //report status from ReportStatus enum, default is OPEN

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_id", nullable = false)
    val createdBy: User, //user who created the report

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "handled_by_id")
    var handledBy: User? = null, //user who is handling the report (if assigned)

    @Column(nullable = false)
    val createdAt: LocalDateTime, //timestamp when the report was created

    @Column
    var closedAt: LocalDateTime? = null, //timestamp when the report was closed
)