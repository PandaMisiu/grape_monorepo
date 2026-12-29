package org.mb.server_service.dto;

import lombok.Builder;

import java.time.Instant;
import java.util.List;

@Builder
public record MemberDTO (
        String memberID,
        String serverID,
        String userID,
        Instant joinedAt,
        List<String> roles,
        String serverUsername
){}
