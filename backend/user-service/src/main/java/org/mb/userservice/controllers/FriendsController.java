package org.mb.userservice.controllers;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.userservice.dto.FriendshipDTO;
import org.mb.userservice.dto.InviteDTO;
import org.mb.userservice.request.CreateInviteBody;
import org.mb.userservice.request.AcceptInviteBody;
import org.mb.userservice.response.ApiResponse;
import org.mb.userservice.response.WebSocketMessage;
import org.mb.userservice.service.FriendsService;
import org.mb.userservice.service.InviteService;
import org.mb.userservice.service.RedisPublisher;
import org.mb.userservice.service.UserService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
@Slf4j
public class FriendsController {
    private final InviteService inviteService;
    private final FriendsService friendsService;

    private final RedisPublisher redisPublisher;
    private final UserService userService;

    @GetMapping("/invites")
    public Mono<List<InviteDTO>> getUserFriendInvites(@AuthenticationPrincipal Jwt jwt){
        return inviteService.fetchFriendInvites(jwt.getSubject());
    }

    @GetMapping
    public Mono<List<FriendshipDTO>> getUserFriendList(@AuthenticationPrincipal Jwt jwt){
        return friendsService.fetchUserFriendList(jwt.getSubject());
    }

    @GetMapping("/friendship")
    public Mono<String> getFriendshipID(@NotBlank @RequestParam String userID1, @NotBlank @RequestParam String userID2 ){
        return friendsService.fetchFriendshipID(userID1,userID2);
    }


    @PostMapping("/invite")
    public Mono<ApiResponse> sendFriendInvite(@Valid @RequestBody CreateInviteBody body) {
        String senderID = body.senderID(), receiverUsername = body.receiverUsername();
        log.info("Creating friend invite");
        return inviteService.createInvite(senderID, receiverUsername)
                .flatMap(dto ->
                        redisPublisher.publish("friend-invite-send", new WebSocketMessage<>(dto.receiverID(), dto))
                                .then(redisPublisher.publish("friend-invite-send", new WebSocketMessage<>(dto.senderID(), dto)))
                                .thenReturn(dto)
                )
                .map(dto -> new ApiResponse(true, "Invite sent"));

    }

    @PostMapping("/invite/accept")
    public Mono<ApiResponse> acceptFriendInvite(@Valid @RequestBody AcceptInviteBody body,@AuthenticationPrincipal Jwt jwt) {
        String inviteID = body.inviteID(), user1ID = body.user1ID(), user2ID = body.user2ID();

        return inviteService.acceptInvite(inviteID)
                .flatMap(dto->redisPublisher.publish("friend-invite-accept",new WebSocketMessage<>(dto.friendshipDTO().user1ID(),dto))
                        .then(redisPublisher.publish("friend-invite-accept",new WebSocketMessage<>(dto.friendshipDTO().user2ID(),dto)))
                        .then(userService.createPrivateChat(user1ID,user2ID,jwt))
                            .thenReturn(new ApiResponse(true, "Invite accepted")));
    }

    @PatchMapping("/invite/reject/{inviteID}")
    public Mono<ApiResponse> rejectFriendInvite(@NotBlank @PathVariable String inviteID) {
        return inviteService.rejectInvite(inviteID)
                .flatMap(dto->redisPublisher.publish("friend-invite-reject",new WebSocketMessage<>(dto.receiverID(),dto))
                        .then(redisPublisher.publish("friend-invite-reject",new WebSocketMessage<>(dto.senderID(),dto))))
                .thenReturn(new ApiResponse(true, "Invite rejected"));
    }

    @DeleteMapping
    public Mono<ApiResponse> removeFriend(@NotBlank @RequestParam String friendshipID) {
        return friendsService.removeFriend(friendshipID)
                .flatMap(dto->redisPublisher.publish("friend-remove",new WebSocketMessage<>(dto.user1ID(),dto))
                        .then(redisPublisher.publish("friend-remove",new WebSocketMessage<>(dto.user2ID(),dto))))
                .thenReturn(new ApiResponse(true, "Friend removed"));

    }
}
