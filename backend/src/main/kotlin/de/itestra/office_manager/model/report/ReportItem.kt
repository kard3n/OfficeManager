package de.itestra.office_manager.model.report

import jakarta.persistence.*

@Entity(name = "report_item")
@Table(name = "report_items")
data class ReportItem(
    @Id @SequenceGenerator(name = "report_gen", sequenceName = "report_item_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.IDENTITY, generator = "report_gen")
    val id: Long?,

    @Column(nullable = false)
    var name: String,

    /**
     * Foreign key to ReportCategory. Every ReportItem must belong to a ReportCategory.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    var category: ReportCategory
)
