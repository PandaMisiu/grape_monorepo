package org.mb.messageservice.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;

@Builder
public record ServerMessageBody (
        @NotBlank
        String channelID,
        @NotBlank
        String serverID,
        @NotBlank
        String content
){}
