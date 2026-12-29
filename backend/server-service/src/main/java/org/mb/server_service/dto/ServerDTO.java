package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record ServerDTO(
    String serverID,
    String name,
    int position
){}
