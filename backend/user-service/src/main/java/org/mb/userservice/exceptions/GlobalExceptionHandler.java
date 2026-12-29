package org.mb.userservice.exceptions;

import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.util.NoSuchElementException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public Mono<ResponseEntity<String>> handleResponseStatusException(ResponseStatusException e) {
        return Mono.just(ResponseEntity.status(e.getStatusCode()).body(e.getReason() + "\n" + e.getCause()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public Mono<ResponseEntity<String>> handleIllegalArgumentException(IllegalArgumentException e) {
        return Mono.just(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage() + "\n" + e.getCause()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public Mono<ResponseEntity<String>> handleNoSuchElementException(NoSuchElementException e) {
        return Mono.just(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage() + "\n" + e.getCause()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Mono<ResponseEntity<String>> handleMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        return Mono.just(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage() + "\n" + e.getCause()));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public Mono<ResponseEntity<String>> handleDataIntegrityViolationException(DataIntegrityViolationException e) {
        return Mono.just(ResponseEntity.status(HttpStatus.CONFLICT).body("Conflict: " + e.getMessage() + "\n" + e.getCause()));
    }

    @ExceptionHandler(JsonProcessingException.class)
    public Mono<ResponseEntity<String>> handleJsonProcessingException(JsonProcessingException e) {
        return Mono.just(ResponseEntity.status(HttpStatus.FAILED_DEPENDENCY).body("Error JSON: " + e.getMessage() + "\n" + e.getCause()));
    }

    @ExceptionHandler(Exception.class)
    public Mono<ResponseEntity<String>> handleGenericException(Exception e) {
        return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Internal server error: " + e.getMessage() + "\n" + e.getCause()));
    }
}
