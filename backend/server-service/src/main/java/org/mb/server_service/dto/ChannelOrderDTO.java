package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record ChannelOrderDTO(
        String channelID,
        int position
) {}
