package org.mb.server_service.dto;

import lombok.Builder;

import java.time.Instant;

@Builder
public record BanDTO(
        String banID,
        String serverID,
        String userID,
        String bannedBy,
        Instant bannedAt
) {
}
