package org.mb.server_service.requestBody;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;

@Builder
public record RenameChannelGroupBody(
        @NotBlank
        String groupID,
        @NotBlank
        String serverID,
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String newGroupName
){}
