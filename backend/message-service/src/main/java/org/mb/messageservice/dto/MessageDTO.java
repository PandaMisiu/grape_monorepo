package org.mb.messageservice.dto;

import lombok.Builder;

import java.time.Instant;
import java.time.ZonedDateTime;


@Builder
public record MessageDTO(
    String messageID,
    String destinationID,
    String userID,
    String content,
    Instant createdAt,
    Instant editedAt
){}