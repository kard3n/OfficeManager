package de.itestra.office_manager.model.report

import jakarta.persistence.*

@Entity(name = "report_category")
@Table(name = "report_categories")
data class ReportCategory(
    @Id @SequenceGenerator(name = "report_cat_gen", sequenceName = "report_category_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.IDENTITY, generator = "report_cat_gen")
    val id: Long?,

    @Column(nullable = false, unique = true)
    var name: String,

    @Column(nullable = true)
    var icon: String? = null,

    @OneToMany(mappedBy = "category", cascade = [CascadeType.ALL], orphanRemoval = true)
    var items: MutableSet<ReportItem> = mutableSetOf()
)
