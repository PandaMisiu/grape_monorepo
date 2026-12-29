package org.mb.userservice.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;

import java.time.LocalDate;
import java.time.ZonedDateTime;

@Builder
public record CreateUserRequest (
        @NotBlank
        String userID,

        @NotBlank @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{3,19}$", message = "Invalid username format")
        String username,

        @NotBlank @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{3,19}$", message = "Invalid username format")
        String displayUsername,

        @NotBlank @Email
        String email,

        @NotNull
        LocalDate birthDate
){
}