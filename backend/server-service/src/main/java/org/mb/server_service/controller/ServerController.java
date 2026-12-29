package org.mb.server_service.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.ServerOrderDTO;
import org.mb.server_service.model.Invite;
import org.mb.server_service.model.Server;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.requestBody.*;
import org.mb.server_service.response.ApiResponse;
import org.mb.server_service.response.WebSocketMessage;
import org.mb.server_service.service.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/server")
@RequiredArgsConstructor
@EnableMethodSecurity
public class ServerController {
    private final ServerService serverService;
    private final ServerInviteService serverInviteService;
    private final MembersService membersService;
    private final RedisPublisher redisPublisher;
    private final PermissionService permissionService;
    private final SetupService setupService;

    @PostMapping("/create")
    public Mono<Server> createServer(@Valid @RequestBody CreateServerBody body,@AuthenticationPrincipal Jwt jwt){
        String serverName = body.serverName().trim(), ownerID = jwt.getSubject();

        return setupService.setupServer(serverName,ownerID);
    }

    @DeleteMapping("/delete")
    public Mono<ApiResponse> deleteServer(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt) {
        return permissionService.canDeleteServer(jwt.getSubject(),serverID.trim())
                .then(serverService.deleteServer(serverID,jwt)
                .flatMap(dto-> redisPublisher.publish("server-delete", new WebSocketMessage<>(serverID, dto)))
                .thenReturn(new ApiResponse(true, "Server deleted")));
    }

    @GetMapping("/servers")
    public Mono<List<Server>> getUserServers(@AuthenticationPrincipal Jwt jwt) {
        return membersService.getUserServers(jwt.getSubject());
    }

    @PutMapping("/servers/order")
    public Mono<ApiResponse> updateUserServerOrder(@AuthenticationPrincipal Jwt jwt,
                                            @RequestBody List<ServerOrderDTO> serverOrder) {
        return membersService.updateOrder(jwt.getSubject(), serverOrder)
                .thenReturn(new ApiResponse(true, "Server order updated"));
    }


    @GetMapping("/{serverID}")
    public Mono<Server> getServerData(@NotBlank @PathVariable String serverID,@AuthenticationPrincipal Jwt jwt) {
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(serverService.fetchServerOrThrow(serverID.trim()));
    }

    @PatchMapping("/rename")
    public Mono<ApiResponse> renameServer(@Valid @RequestBody RenameServerBody body, @AuthenticationPrincipal Jwt jwt) {
        String serverName = body.serverName().trim(),serverID = body.serverID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID,PermissionType.RENAME_SERVER,
                ()-> serverService.renameServer(serverID,serverName)
                            .flatMap(dto-> redisPublisher.publish("server-rename", new WebSocketMessage<>(serverID, dto)))
                            .thenReturn(new ApiResponse(true, "Server renamed")));
    }


    @GetMapping("/invites")
    public Mono<List<Invite>> getServerInvites(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt){
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(serverInviteService.fetchServerInvites(serverID.trim()));
    }


    @PostMapping("/invite/generate")
    public Mono<String> generateServerInvite(@Valid @RequestBody GenerateInviteBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(),duration = body.duration().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID,PermissionType.GENERATE_INVITE,
                ()-> serverInviteService.generateInviteCode(serverID,jwt.getSubject(),duration)
                .flatMap((dto)->redisPublisher.publish("server-invite-generate",new WebSocketMessage<>(serverID,dto))
                        .thenReturn(dto.getCode())));
    }

    @PostMapping("/join")
    public Mono<Server> joinServer(@Valid @RequestBody JoinServerBody body, @AuthenticationPrincipal Jwt jwt){
        String code = body.code().trim();

        return serverInviteService.fetchInviteByCodeOrThrow(code)
                .flatMap(invite->permissionService.canUserJoinServer(jwt.getSubject(),invite.getServerID())
                        .then(serverInviteService.joinServerWithCode(jwt.getSubject(),code)
                            .flatMap(dto->
                                redisPublisher.publish("server-join", new WebSocketMessage<>(dto.server().getServerID(),dto.memberDTO()))
                                    .thenReturn(dto.server())
                            )
                        )
                );
    }
}












