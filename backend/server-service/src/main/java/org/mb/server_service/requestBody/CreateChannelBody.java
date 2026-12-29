package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;
import org.mb.server_service.model.util.ChannelType;

@Builder
public record CreateChannelBody(
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String channelName,

        @NotBlank
        String groupID,

        @NotBlank
        String serverID,

        @NotNull
        ChannelType type
){}
