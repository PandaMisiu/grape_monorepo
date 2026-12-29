package org.mb.server_service.requestBody;


import jakarta.validation.constraints.NotBlank;

public record DeleteChannelBody (
        @NotBlank
        String serverID,
        @NotBlank
        String channelID
){}
