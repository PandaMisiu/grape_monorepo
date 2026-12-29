package org.mb.server_service.requestBody;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Builder
public record RenameChannelBody(
        @NotBlank
        String channelID,
        @NotBlank
        String groupID,
        @NotBlank
        String serverID,
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String newChannelName
){}
