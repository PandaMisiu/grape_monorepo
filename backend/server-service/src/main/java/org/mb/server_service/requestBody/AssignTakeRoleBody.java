package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;

public record AssignTakeRoleBody(
        @NotBlank
        String serverID,
        @NotBlank
        String userID,
        @NotBlank
        String roleID
) {}
