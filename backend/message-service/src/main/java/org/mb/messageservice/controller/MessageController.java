package org.mb.messageservice.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.messageservice.dto.MessageDTO;
import org.mb.messageservice.dto.PrivateChatCompactDTO;
import org.mb.messageservice.dto.PrivateChatDTO;
import org.mb.messageservice.requestBody.CreatePrivateChat;
import org.mb.messageservice.requestBody.EditMessageBody;
import org.mb.messageservice.requestBody.PrivateMessageBody;
import org.mb.messageservice.requestBody.ServerMessageBody;
import org.mb.messageservice.response.WebSocketMessage;
import org.mb.messageservice.service.*;
import org.mb.messageservice.response.ApiResponse;
import org.mb.messageservice.util.PermissionType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@Slf4j
public class MessageController {

    private final ServerMessageService serverMessageService;
    private final PrivateMessageService privateMessageService;
    private final PermissionService permissionService;
    private final PrivateChatService privateChatService;
    private final RedisPublisher redisPublisher;


    @GetMapping("/{channelID}")
    public Mono<List<MessageDTO>> getSortedChannelMessages(@NotBlank @PathVariable String channelID) {
        return serverMessageService.fetchChannelMessages(channelID);
    }

    @PostMapping("/channel/send")
    public Mono<ApiResponse> saveChannelMessage(@Valid @RequestBody ServerMessageBody body,@AuthenticationPrincipal Jwt jwt) {
        String userID = jwt.getSubject(), serverID = body.serverID(), channelID = body.channelID(), content = body.content();
        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.SEND_MESSAGES, jwt,
                ()-> serverMessageService.saveChannelMessage(userID,channelID,content)
                .flatMap(dto->redisPublisher.publish("channel-message-send",new WebSocketMessage<>(body.channelID(),dto)))
                .thenReturn(new ApiResponse(true, "Message sent")));
    }

    @PatchMapping("/channel/edit")
    public Mono<ApiResponse> editChannelMessage(@Valid @RequestBody EditMessageBody body, @AuthenticationPrincipal Jwt jwt){
        String messageID = body.messageID(), content = body.content(),userID = jwt.getSubject();
        return serverMessageService.editChannelMessage(messageID,userID,content)
                .flatMap(dto->redisPublisher.publish("channel-message-edit",new WebSocketMessage<>(body.destination(),dto)))
                .thenReturn(new ApiResponse(true, "Message sent"));
    }

    @DeleteMapping("/channel/delete")
    public Mono<ApiResponse> deleteChannelMessage(@NotBlank @RequestParam String messageID,
                                                             @NotBlank @RequestParam String destination,
                                                             @NotBlank @RequestParam String serverID,
                                                             @AuthenticationPrincipal Jwt jwt){
        return permissionService.requirePermission(jwt.getSubject(),serverID, PermissionType.DELETE_MESSAGES, jwt,
                ()->  serverMessageService.deleteChannelMessage(messageID)
                .flatMap(dto->redisPublisher.publish("channel-message-delete",new WebSocketMessage<>(destination,dto)))
                .thenReturn(new ApiResponse(true, "Message deleted")));
    }

    // USED ONLY WHEN DELETING CHANNEL
    @DeleteMapping("/channel/delete/all")
    public Mono<ApiResponse> deleteAllChannelMessages(@NotBlank @RequestParam String channelID){
        return serverMessageService.deleteAllChannelMessages(channelID)
                .thenReturn(new ApiResponse(true, "All channel messages deleted"));
    }

    // USED ONLY WHEN DELETING CHANNEL GROUP
    @DeleteMapping("/channel/delete/all-batch")
    public Mono<ApiResponse> deleteBatchAllChannelMessages(@NotNull @RequestParam List<String> channelIDs){
        return serverMessageService.deleteBatchAllChannelMessages(channelIDs)
                .thenReturn(new ApiResponse(true, "All channel messages deleted from a batch"));
    }

    // ----- PM -----

    @GetMapping("/pm")
    public Mono<List<MessageDTO>> getSortedPrivateMessages(@NotBlank @RequestParam String chatID, @AuthenticationPrincipal Jwt jwt) {
        return permissionService.canAccessChat(chatID,jwt.getSubject())
                .then(privateMessageService.fetchPrivateMessages(chatID));
    }

    @PostMapping("/pm/send")
    public Mono<ResponseEntity<ApiResponse>> savePrivateMessage(@Valid @RequestBody PrivateMessageBody body, @AuthenticationPrincipal Jwt jwt) {
        String senderID = jwt.getSubject(), content = body.content(), chatID = body.chatID();
        return permissionService.canAccessChat(chatID,jwt.getSubject())
                .then(privateMessageService.savePrivateMessage(chatID,senderID,content)
                .flatMap(dto->redisPublisher.publish("private-message-send",new WebSocketMessage<>(body.chatID(),dto)))
                .then(privateChatService.updateLastMessageSent(body.chatID()))
                .flatMap(dto->redisPublisher.publish("private-chat-update",new WebSocketMessage<>(body.chatID(),dto)))
                .thenReturn(ResponseEntity.ok(new ApiResponse(true, "Message sent"))));
    }

    @PatchMapping("/pm/edit")
    public Mono<ResponseEntity<ApiResponse>> editPrivateMessage(@Valid @RequestBody EditMessageBody body, @AuthenticationPrincipal Jwt jwt){
        String messageID = body.messageID(), content = body.content(),userID = jwt.getSubject();
        log.info("Editing message {} by user {}",messageID,userID);
        return permissionService.canEditMessage(messageID,userID)
                .then(privateMessageService.editPrivateMessage(messageID,userID,content)
                .flatMap(dto->redisPublisher.publish("private-message-edit",new WebSocketMessage<>(body.destination(),dto)))
                .thenReturn(ResponseEntity.ok(new ApiResponse(true, "Message sent"))));
    }

    @DeleteMapping("/pm/delete")
    public Mono<ApiResponse> deletePrivateMessage(@NotBlank @RequestParam String messageID, @NotBlank @RequestParam String destination, @AuthenticationPrincipal Jwt jwt){
        log.info("Deleting message {} by user {}",messageID,jwt.getSubject());
        return permissionService.canEditMessage(messageID,jwt.getSubject())
                .then(privateMessageService.deletePrivateMessage(messageID)
                .flatMap(dto->redisPublisher.publish("private-message-delete",new WebSocketMessage<>(destination,dto)))
                .thenReturn(new ApiResponse(true,"Private message deleted")));
    }


    // CHATS
    @GetMapping("/chats")
    public Mono<List<PrivateChatCompactDTO>> getUsersPrivateChats(@AuthenticationPrincipal Jwt jwt) {
        return privateChatService.fetchPrivateChatList(jwt.getSubject());
    }


    // used by user-service
    @PostMapping("/chat")
    public Mono<ApiResponse> getOrCreatePrivateChat(@Valid @RequestBody CreatePrivateChat body, @AuthenticationPrincipal Jwt jwt){
        String user1ID = body.user1ID(), user2ID = body.user2ID();
        return privateChatService.getOrCreateChat(user1ID,user2ID)
            .flatMap(dto->privateChatService.mapPrivateChatToCompactDTO(dto,user1ID)
                .flatMap(user1dto->redisPublisher.publish("friend-private-chat-create",new WebSocketMessage<>(user1ID,user1dto))
                    .then(privateChatService.mapPrivateChatToCompactDTO(dto,user2ID))
                     .flatMap(user2dto->redisPublisher.publish("friend-private-chat-create",new WebSocketMessage<>(user2ID,user2dto))
                        .thenReturn(new ApiResponse(true,"Created private chat")))));
    }
}
