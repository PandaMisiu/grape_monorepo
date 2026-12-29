package org.mb.server_service.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.RoleReorderDTO;
import org.mb.server_service.dto.ServerRoleDTO;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.requestBody.AssignTakeRoleBody;
import org.mb.server_service.requestBody.CreateServerRoleBody;
import org.mb.server_service.requestBody.ReorderServerRolesBody;
import org.mb.server_service.requestBody.UpdateServerRoleBody;
import org.mb.server_service.response.ApiResponse;
import org.mb.server_service.response.WebSocketMessage;
import org.mb.server_service.service.PermissionService;
import org.mb.server_service.service.RedisPublisher;
import org.mb.server_service.service.RoleService;
import org.mb.server_service.service.ServerService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
@Slf4j
public class RoleController {
    private final RoleService roleService;
    private final RedisPublisher redisPublisher;
    private final ServerService serverService;
    private final PermissionService permissionService;

    @GetMapping("/{serverID}")
    public Mono<List<ServerRoleDTO>> getRoles(@NotBlank @PathVariable String serverID, @AuthenticationPrincipal Jwt jwt) {
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(roleService.fetchAllServerRoles(serverID));
    }

    @PostMapping
    public Mono<ApiResponse> createRole(@Valid @RequestBody CreateServerRoleBody body,
                                              @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(),roleName = body.roleName().trim();
        String userID = jwt.getSubject();
        Set<PermissionType> permissions = body.permissions();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_ROLES,
                ()->roleService.createRole(serverID,userID,roleName,permissions)
                .flatMap((dto)->redisPublisher.publish("server-role-create",new WebSocketMessage<>(serverID,dto))
                    .thenReturn(new ApiResponse(true, "Role created"))));

    }

    @PostMapping("/assign")
    public Mono<ApiResponse> assignRole(@Valid @RequestBody AssignTakeRoleBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(), userID = body.userID().trim(), roleID = body.roleID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_ROLES,
                ()->permissionService.canManageMember(jwt.getSubject(),userID,serverID)
                    .then(roleService.assignRole(serverID,roleID,userID)
                    .flatMap((dto)->redisPublisher.publish("server-role-assign",new WebSocketMessage<>(serverID,dto))
                            .thenReturn(new ApiResponse(true, "Role assigned")))));
    }

    @PostMapping("/take")
    public Mono<ApiResponse> takeRole(@Valid @RequestBody AssignTakeRoleBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(), userID = body.userID().trim(), roleID = body.roleID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_ROLES,
                ()->permissionService.canManageMember(jwt.getSubject(),userID,serverID)
                        .then(roleService.takeRole(serverID,roleID,userID)
                .flatMap((dto)->redisPublisher.publish("server-role-take",new WebSocketMessage<>(serverID,dto))
                        .thenReturn(new ApiResponse(true, "Role taken")))));
    }

    @PutMapping
    public Mono<ApiResponse> editRole(@Valid @RequestBody UpdateServerRoleBody body,@AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(), roleName = body.roleName().trim(), roleID = body.roleID().trim();
        Set<PermissionType> permissions = body.permissions();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_ROLES,
                ()->permissionService.canManageRole(jwt.getSubject(),serverID,roleID)
                    .then(roleService.editRole(roleID,roleName,permissions,serverID,jwt.getSubject())
                    .flatMap((dto)->redisPublisher.publish("server-role-edit",new WebSocketMessage<>(serverID,dto))
                            .thenReturn(new ApiResponse(true, "Role edited")))));
    }

    @DeleteMapping
    public Mono<ApiResponse> deleteRole(@NotBlank @RequestParam String serverID,
                                        @NotBlank @RequestParam String roleID,
                                        @AuthenticationPrincipal Jwt jwt){
        return permissionService.requirePermission(jwt.getSubject(),serverID.trim(), PermissionType.MANAGE_ROLES,
                ()->permissionService.canManageRole(jwt.getSubject(),serverID.trim(),roleID.trim())
                    .then(roleService.deleteRole(roleID.trim())
                    .flatMap(dto->redisPublisher.publish("server-role-delete",new WebSocketMessage<>(serverID.trim(),dto))
                            .thenReturn(new ApiResponse(true, "Role deleted")))));
    }

    @PatchMapping("/reorder")
    public Mono<ApiResponse> reorderRoles(@Valid @RequestBody ReorderServerRolesBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim();
        List<RoleReorderDTO> order = body.order();
        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_ROLES,
                ()->roleService.reorderRoles(serverID,order)
                        .flatMap(dto->redisPublisher.publish("server-role-reorder",new WebSocketMessage<>(serverID,dto))
                                .thenReturn(new ApiResponse(true, "Roles reordered"))));

    }


    @GetMapping("/permissions")
    public Mono<List<PermissionType>> getPermissions(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt){
        return permissionService.getUserPermissions(jwt.getSubject(),serverID);
    }

}
