package org.mb.server_service.requestBody;


import jakarta.validation.constraints.NotBlank;

public record DeleteChannelGroupBody (
        @NotBlank
        String serverID,
        @NotBlank
        String groupID
){}