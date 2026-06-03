package de.itestra.office_manager.validation

import com.fasterxml.jackson.annotation.JsonProperty


data class ValidationErrorResponse(val violations: MutableList<ConstraintViolation> = mutableListOf()) {

    fun addViolation(violation: ConstraintViolation) {
        violations.add(violation)
    }
}

data class ConstraintViolation(
    @JsonProperty("fieldName") val fieldName: String, @JsonProperty("message") val message: String
)
