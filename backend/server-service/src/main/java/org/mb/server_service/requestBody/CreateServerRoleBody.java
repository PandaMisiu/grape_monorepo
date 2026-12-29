package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;
import org.mb.server_service.model.util.PermissionType;

import java.util.Set;

@Builder
public record CreateServerRoleBody(
        @NotBlank
        String serverID,
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String roleName,
        @NotNull
        Set<PermissionType> permissions
) {
}
