package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record ServerKickDTO (
        String serverID,
        MemberDTO member
){}
