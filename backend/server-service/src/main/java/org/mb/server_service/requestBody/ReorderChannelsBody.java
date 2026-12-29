package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.mb.server_service.dto.ChannelGroupDTO;

import java.util.List;

public record ReorderChannelsBody(
        @NotBlank
        String serverID,
        @NotNull
        List<ChannelGroupDTO> newOrder
) {
}
