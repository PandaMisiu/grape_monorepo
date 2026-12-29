package org.mb.server_service.dto;

import lombok.Builder;
import org.mb.server_service.model.util.PermissionType;

import java.util.Set;

@Builder
public record ServerRoleDTO(
        String roleID,
        String roleName,
        String serverID,
        int position,
        Set<PermissionType> permissions
) {}
