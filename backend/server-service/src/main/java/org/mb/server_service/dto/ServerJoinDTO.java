package org.mb.server_service.dto;

import lombok.Builder;
import org.mb.server_service.model.Server;

@Builder
public record ServerJoinDTO (
        Server server,
        MemberDTO memberDTO
) {}
