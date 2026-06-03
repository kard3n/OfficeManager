package de.itestra.office_manager.validation

import jakarta.validation.ConstraintViolationException
import org.springframework.http.HttpStatus
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ControllerAdvice
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.ResponseBody
import org.springframework.web.bind.annotation.ResponseStatus


@ControllerAdvice
class ErrorHandlingControllerAdvice {

    @ExceptionHandler(ConstraintViolationException::class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    fun onConstraintValidationException(e: ConstraintViolationException): ValidationErrorResponse {
        val error = ValidationErrorResponse()
        for (violation in e.constraintViolations) {
            error.addViolation(
                ConstraintViolation(violation.propertyPath.toString(), violation.message)
            )
        }
        return error
    }

    @ExceptionHandler(MethodArgumentNotValidException::class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    fun onMethodArgumentNotValidException(
        e: MethodArgumentNotValidException
    ): ValidationErrorResponse {
        val error = ValidationErrorResponse()
        for (fieldError in e.bindingResult.fieldErrors) {
            error.addViolation(
                ConstraintViolation(fieldError.field, fieldError.defaultMessage ?: "No message provided.")
            )
        }
        return error
    }

    @ExceptionHandler(RuntimeException::class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    fun onRuntimeException(e: RuntimeException): RuntimeErrorResponse {
        val error = RuntimeErrorResponse(
            message = e.message ?: "No message provided"
        )
        return error
    }

}