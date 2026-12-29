package org.mb.server_service.exceptions;

import com.fasterxml.jackson.core.JsonProcessingException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

@RestControllerAdvice
@ControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public Mono<ResponseEntity<String>> handleResponseStatusException(ResponseStatusException e) {
        log.error(e.getMessage(), e.getCause());
        return Mono.just(ResponseEntity.status(e.getStatusCode()).body(e.getReason()));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public Mono<ResponseEntity<String>> handleDataIntegrityViolationException(DataIntegrityViolationException e) {
        log.error(e.getMessage(), e.getCause());
        return Mono.just(ResponseEntity.status(HttpStatus.CONFLICT).body("Conflict: " + e.getMessage()));
    }

    @ExceptionHandler(JsonProcessingException.class)
    public Mono<ResponseEntity<String>> handleJsonProcessingException(JsonProcessingException e) {
        log.error(e.getMessage(), e.getCause());
        return Mono.just(ResponseEntity.status(HttpStatus.FAILED_DEPENDENCY).body("Error JSON: " + e.getMessage()));
    }

    @ExceptionHandler(NoPermissionException.class)
    public Mono<ResponseEntity<String>> handleNoPermissionException(NoPermissionException e) {
        log.error(e.getMessage(), e.getCause());
        return Mono.just(ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage()));
    }


    @ExceptionHandler(Exception.class)
    public Mono<ResponseEntity<String>> handleGenericException(Exception e) {
        log.error(e.getMessage(), e.getCause());
        return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Internal server error: " + e.getMessage()));
    }

}
