package org.mb.authservice.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZonedDateTime;

@Builder
public record RegisterBody(
        @NotBlank
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{3,19}$", message = "Invalid username format")
        String username,

        @NotBlank
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{3,19}$", message = "Invalid username format")
        String displayUsername,

        @Email
        String email,

        @NotBlank
        @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,40}$", message = "Invalid password format")
        String password,

        @NotNull
        LocalDate birthDate
){}
