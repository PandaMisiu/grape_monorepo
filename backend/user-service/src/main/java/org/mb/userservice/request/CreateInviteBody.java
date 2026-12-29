package org.mb.userservice.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CreateInviteBody(
        @NotBlank
        String senderID,
        @NotBlank
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{3,19}$", message = "Invalid username format")
        String receiverUsername) {}
