package de.itestra.office_manager.db

import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.CommandLineRunner
import org.springframework.core.io.ClassPathResource
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator
import org.springframework.stereotype.Component
import javax.sql.DataSource

@Component
class SqlSeeder(
    private val dataSource: DataSource,
    private val jdbcTemplate: JdbcTemplate,

    @Value("\${DEV:false}")
    private val seedDatabase: Boolean
) : CommandLineRunner {

    override fun run(vararg args: String?) {
        if (seedDatabase) {
            logger.info("Running in DEV Setup for Database")
            runSqlScript()
        }
    }

    private val logger = LoggerFactory.getLogger(this::class.java)


    private fun runSqlScript() {
        //check if users is empty
        val count = jdbcTemplate.queryForObject("SELECT count(*) FROM public.users", Long::class.java)

        if (count != null && count == 0L) {
            try {
                val resource = ClassPathResource("seedData.sql")
                val databasePopulator = ResourceDatabasePopulator(resource)
                databasePopulator.execute(dataSource)

                //correct the sequence counter
                jdbcTemplate.execute("SELECT setval('plants_seq', (SELECT MAX(id) FROM public.plants))")
                jdbcTemplate.execute("SELECT setval('parking_reservations_seq', (SELECT MAX(id) FROM public.parking_reservations))")
                jdbcTemplate.execute("SELECT setval('report_item_seq', (SELECT MAX(id) FROM public.report_items))")
                jdbcTemplate.execute("SELECT setval('report_category_seq', (SELECT MAX(id) FROM public.report_categories))")
                jdbcTemplate.execute("SELECT setval('restaurants_seq', (SELECT MAX(id) FROM public.restaurants))")
                jdbcTemplate.execute("SELECT setval('rooms_seq', (SELECT MAX(id) FROM public.rooms))")

                logger.info ("Database now contains mock data")

            } catch (e: Exception) {
                logger.error ("SQL Script Error: ${e.message}")
            }

        } else {
            logger.info("Database not empty!")
        }
    }
}