package de.itestra.office_manager

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication(scanBasePackages = ["de.itestra.office_manager", "de.itestra.office_manager.controller"])
class OfficeManagerApplication

fun main(args: Array<String>) {
	runApplication<OfficeManagerApplication>(*args)
}
