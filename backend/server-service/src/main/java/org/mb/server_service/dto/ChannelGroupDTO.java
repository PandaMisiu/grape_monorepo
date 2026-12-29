package org.mb.server_service.dto;


import lombok.Builder;

import java.util.List;

@Builder
public record ChannelGroupDTO(
        String serverID,
        String groupID,
        String groupName,
        int position,
        List<ChannelDTO> channels
){}
