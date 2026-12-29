package org.mb.messageservice.dto;

import lombok.Builder;

import java.time.Instant;

@Builder
public record PrivateChatCompactDTO(
        String chatID,
        String friendID,
        Instant lastMessageSentAt
) {
}
