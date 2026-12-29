package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;

public record BanUserBody(
        @NotBlank
        String userID,

        @NotBlank
        String serverID
){}
