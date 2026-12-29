package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record GroupOrderDTO(
        String groupID,
        int position
) {}
