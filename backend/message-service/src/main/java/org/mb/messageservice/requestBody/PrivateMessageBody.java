package org.mb.messageservice.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record PrivateMessageBody(
        @NotBlank
        String chatID,
        @NotBlank
        String content
) {
}
