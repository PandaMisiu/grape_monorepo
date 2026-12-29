package org.mb.messageservice.requestBody;

import jakarta.validation.constraints.NotBlank;

public record EditMessageBody(
        @NotBlank
        String messageID,
        @NotBlank
        String destination,
        @NotBlank
        String content
) {}
