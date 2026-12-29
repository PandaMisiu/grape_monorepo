package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.mb.server_service.model.util.PermissionType;

import java.util.Set;

public record UpdateServerRoleBody(
        @NotBlank
        String roleID,

        @NotBlank
        String serverID,

        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String roleName,

        Set<PermissionType> permissions
) {
}
