package org.mb.server_service.dto;

import lombok.Builder;

@Builder
public record AssignTakeRoleDTO(
        String serverID,
        String userID,
        String roleID
) {}

