package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangeServerUsernameBody(
        @NotBlank
        String serverID,
        @NotBlank
        String userID,
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String newUsername
) {
}
