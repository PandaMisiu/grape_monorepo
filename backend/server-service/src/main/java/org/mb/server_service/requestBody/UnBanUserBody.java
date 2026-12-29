package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;

public record UnBanUserBody(
        @NotBlank
        String banID,
        @NotBlank
        String userID,
        @NotBlank
        String serverID
){}
