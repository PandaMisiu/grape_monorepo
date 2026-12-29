package org.mb.authservice.request;

import lombok.Builder;

import java.time.LocalDate;

@Builder
public record CreateAccountRequest(
    String userID,
    String username,
    String displayUsername,
    String email,
    LocalDate birthDate
){}
