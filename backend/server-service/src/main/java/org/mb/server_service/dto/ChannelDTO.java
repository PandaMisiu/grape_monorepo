package org.mb.server_service.dto;

import lombok.Builder;
import org.mb.server_service.model.util.ChannelType;

@Builder
public record ChannelDTO(
        String serverID,
        String channelID,
        String channelName,
        ChannelType channelType,
        String groupID,
        int position
){}
