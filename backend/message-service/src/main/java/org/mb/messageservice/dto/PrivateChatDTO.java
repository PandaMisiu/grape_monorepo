package org.mb.messageservice.dto;

import lombok.Builder;

import java.time.Instant;

@Builder
public record PrivateChatDTO(
        String chatID,
        String user1ID,
        String user2ID,
        Instant lastMessageSentAt
) {
}
