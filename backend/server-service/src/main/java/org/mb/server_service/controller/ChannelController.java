package org.mb.server_service.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.mb.server_service.dto.ChannelGroupDTO;
import org.mb.server_service.model.util.ChannelType;
import org.mb.server_service.model.util.PermissionType;
import org.mb.server_service.requestBody.*;
import org.mb.server_service.response.ApiResponse;
import org.mb.server_service.response.WebSocketMessage;
import org.mb.server_service.service.ChannelService;
import org.mb.server_service.service.PermissionService;
import org.mb.server_service.service.RedisPublisher;
import org.mb.server_service.service.SetupService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/channels")
@RequiredArgsConstructor
public class ChannelController {

    private final ChannelService channelService;
    private final PermissionService permissionService;
    private final SetupService setupService;
    private final RedisPublisher redisPublisher;

    @GetMapping("/{serverID}")
    public Mono<List<ChannelGroupDTO>> getServerChannels(@NotBlank @PathVariable String serverID,@AuthenticationPrincipal Jwt jwt) {
        return permissionService.canAccessServerData(jwt.getSubject(),serverID)
                .then(channelService.fetchServerChannels(serverID.trim()));
    }

    @PostMapping("/group")
    public Mono<ApiResponse> createChannelGroup(@Valid @RequestBody CreateChannelGroupBody body,@AuthenticationPrincipal Jwt jwt) {
        String serverID = body.serverID().trim(), groupName = body.groupName().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->setupService.setupChannelGroup(groupName,serverID)
                    .flatMap(dto ->
                            redisPublisher.publish("channel-group-create", new WebSocketMessage<>(body.serverID(), dto))
                                    .thenReturn(new ApiResponse(true, "Channel group created"))));
    }

    @DeleteMapping("/group")
    public Mono<ApiResponse> deleteChannelGroup(@NotBlank @RequestParam String groupID, @NotBlank @RequestParam String serverID,
                                                @AuthenticationPrincipal Jwt jwt)  {
        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.deleteChannelGroup(groupID.trim(),jwt)
                    .flatMap(dto->redisPublisher.publish("channel-group-delete", new WebSocketMessage<>(serverID.trim(), dto)))
                    .thenReturn(new ApiResponse(true, "Channel group deleted")));
    }

    @PutMapping("/group")
    public Mono<ApiResponse> renameChannelGroupName(@Valid @RequestBody RenameChannelGroupBody body, @AuthenticationPrincipal Jwt jwt) {
        String serverID = body.serverID().trim(), newGroupName = body.newGroupName().trim(), groupID = body.groupID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.renameChannelGroup(groupID, newGroupName)
                    .flatMap(dto ->
                            redisPublisher.publish("channel-group-rename", new WebSocketMessage<>(serverID, dto))
                                    .thenReturn(new ApiResponse(true, "Channel group renamed"))));
    }

    @PostMapping("/channel")
    public Mono<ApiResponse> createChannel(@Valid @RequestBody CreateChannelBody body, @AuthenticationPrincipal Jwt jwt) {
        String serverID = body.serverID().trim(), channelName = body.channelName().trim(), groupID = body.groupID().trim();
        ChannelType type = body.type();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.addChannel(groupID,serverID,channelName,type)
                    .flatMap(dto ->
                            redisPublisher.publish("channel-create", new WebSocketMessage<>(serverID, dto))
                                    .thenReturn(new ApiResponse(true, "Channel created"))));
    }

    @DeleteMapping("/channel")
    public Mono<ApiResponse> deleteChannel(@NotBlank @RequestParam String channelID,
                                           @NotBlank @RequestParam String serverID,
                                           @AuthenticationPrincipal Jwt jwt)  {
        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.deleteChannel(channelID.trim(),serverID.trim(), jwt)
                    .flatMap(dto->redisPublisher.publish("channel-delete", new WebSocketMessage<>(serverID.trim(), dto)))
                    .thenReturn(new ApiResponse(true, "Channel deleted")));
    }

    @PutMapping("/channel")
    public Mono<ApiResponse> renameChannelName(@Valid @RequestBody RenameChannelBody body, @AuthenticationPrincipal Jwt jwt) {
        String serverID = body.serverID().trim(), newChannelName = body.newChannelName().trim(),
                channelID = body.channelID().trim(), groupID = body.groupID().trim();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.renameChannel(channelID,newChannelName, groupID,serverID)
                    .flatMap(dto ->
                            redisPublisher.publish("channel-rename", new WebSocketMessage<>(serverID, dto))
                                    .thenReturn(new ApiResponse(true, "Channel renamed"))));
    }

    @PutMapping("/reorder")
    public Mono<ApiResponse> reorderChannels(@Valid @RequestBody ReorderChannelsBody body, @AuthenticationPrincipal Jwt jwt) {
        String serverID = body.serverID().trim();
        List<ChannelGroupDTO> newOrder = body.newOrder();

        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.MANAGE_CHANNELS,
                ()->channelService.reorderGroupsAndChannels(newOrder,serverID)
                        .flatMap((dto)->redisPublisher.publish("channel-reorder", new WebSocketMessage<>(serverID, dto))
                                .thenReturn(new ApiResponse(true, "Channels reordered"))));
    }
}














