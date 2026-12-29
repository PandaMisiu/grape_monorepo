package org.mb.server_service.dto;

import lombok.Builder;

import java.time.Instant;

@Builder
public record InviteDTO(
    String inviteID,
    String code,
    String createdBy, // userID
    Instant createdAt,
    Instant expiresAt
){}
