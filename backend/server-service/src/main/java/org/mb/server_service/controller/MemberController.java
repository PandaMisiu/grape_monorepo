package org.mb.server_service.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.MemberDTO;
import org.mb.server_service.model.Ban;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.requestBody.BanUserBody;
import org.mb.server_service.requestBody.ChangeServerUsernameBody;
import org.mb.server_service.requestBody.KickMemberBody;
import org.mb.server_service.requestBody.UnBanUserBody;
import org.mb.server_service.response.ApiResponse;
import org.mb.server_service.response.WebSocketMessage;
import org.mb.server_service.service.BanService;
import org.mb.server_service.service.MembersService;
import org.mb.server_service.service.PermissionService;
import org.mb.server_service.service.RedisPublisher;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
@Slf4j
public class MemberController {
    private final MembersService membersService;
    private final RedisPublisher redisPublisher;
    private final PermissionService permissionService;
    private final BanService banService;

    @GetMapping
    public Mono<List<MemberDTO>> getServerMembers(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt){
        log.info("Server members request for server {}",serverID);
        log.info("User {}",jwt.getSubject());
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(membersService.fetchAllServerMembers(serverID.trim()));
    }

    @DeleteMapping("/kick")
    public Mono<ApiResponse> kickMember(@NotBlank @RequestParam String serverID, @NotBlank @RequestParam String userID, @AuthenticationPrincipal Jwt jwt){

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.KICK_MEMBERS,
                ()-> permissionService.canManageMember(jwt.getSubject(),userID,serverID)
                        .then(membersService.kickMember(serverID,userID)
                                .flatMap((dto)->redisPublisher.publish("server-kick", new WebSocketMessage<>(serverID, dto)))
                                .thenReturn(new ApiResponse(true, "Member kicked"))));
    }

    // same logic as kicking
    @DeleteMapping("/leave")
    public Mono<ApiResponse> leaveServer(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt){
        return permissionService.canLeaveServer(jwt.getSubject(),serverID)
                .then(membersService.kickMember(serverID.trim(),jwt.getSubject())
                        .flatMap((dto)->redisPublisher.publish("server-leave",new WebSocketMessage<>(serverID.trim(), dto))
                                .thenReturn(new ApiResponse(true, "Server left"))));
    }

    @GetMapping("/bans")
    public Mono<List<Ban>> getServerBans(@NotBlank @RequestParam String serverID, @AuthenticationPrincipal Jwt jwt){
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(banService.fetchServerBans(serverID.trim()));
    }

    @PostMapping("/ban")
    public Mono<ApiResponse> banUser(@Valid @RequestBody BanUserBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(),userID = body.userID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID,PermissionType.BAN_MEMBERS,
                ()->permissionService.canManageMember(jwt.getSubject(),userID,serverID)
                        .then(banService.banMember(serverID,userID, jwt.getSubject())
                                .flatMap((dto)->redisPublisher.publish("server-ban",new WebSocketMessage<>(serverID,dto))
                                        .thenReturn(new ApiResponse(true, "User banned")))));
    }

    @PostMapping("/unban")
    public Mono<ApiResponse> unbanUser(@Valid @RequestBody UnBanUserBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(),banID= body.banID().trim(),userID = body.userID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID,PermissionType.BAN_MEMBERS,
                ()-> banService.unbanMember(serverID,userID)
                        .flatMap((dto)->redisPublisher.publish("server-unban",new WebSocketMessage<>(serverID,dto))
                                .thenReturn(new ApiResponse(true, "User unbanned"))));
    }


    @PatchMapping("/username")
    public Mono<ApiResponse> changeServerUsername(@Valid @RequestBody ChangeServerUsernameBody body, @AuthenticationPrincipal Jwt jwt){
        String serverID = body.serverID().trim(),userID = body.userID().trim(),newUsername = body.newUsername().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID,PermissionType.RENAME_MEMBERS,
                ()->permissionService.canManageMember(jwt.getSubject(),userID,serverID)
                        .then(membersService.changeServerUsername(serverID,userID,newUsername)
                                .flatMap((dto)->redisPublisher.publish("server-username-change",new WebSocketMessage<>(serverID,dto))
                                        .thenReturn(new ApiResponse(true, "Server username changed")))));
    }
}
