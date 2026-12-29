package org.mb.messageservice.requestBody;

import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

@Builder
public record CreatePrivateChat(
        @NotBlank
        String user1ID,
        @NotBlank
        String user2ID
) {
}
