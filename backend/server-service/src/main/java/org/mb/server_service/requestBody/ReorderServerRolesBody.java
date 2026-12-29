package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.mb.server_service.dto.RoleReorderDTO;

import java.util.List;

public record ReorderServerRolesBody(
        @NotBlank
        String serverID,
        @NotNull
        List<RoleReorderDTO> order
) {
}
