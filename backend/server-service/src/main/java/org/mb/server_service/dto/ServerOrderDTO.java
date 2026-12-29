package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record ServerOrderDTO(
        String serverID,
        int position
){}
