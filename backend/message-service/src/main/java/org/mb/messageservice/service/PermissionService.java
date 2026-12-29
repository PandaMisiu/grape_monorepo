package org.mb.messageservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.messageservice.exceptions.NoPermissionException;
import org.mb.messageservice.repository.PrivateChatRepository;
import org.mb.messageservice.repository.PrivateMessageRepository;
import org.mb.messageservice.util.PermissionType;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Slf4j
public class PermissionService {

    private final WebClient webClient;
    private final PrivateChatRepository privateChatRepository;
    private final PrivateMessageRepository privateMessageRepository;

    public <T> Mono<T> requirePermission(String userID, String serverID, PermissionType permission, Jwt jwt, Supplier<Mono<T>> action) {
        return hasPermission(userID, serverID, permission, jwt)
                .flatMap(has -> {
                    if (!has) {
                        return Mono.error(new NoPermissionException("No permission: " + permission));
                    }
                    return action.get();
                });
    }

    private Mono<Boolean> hasPermission(String userID, String serverID, PermissionType permission, Jwt jwt) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("http")
                        .host("server-service")
                        .port(8083)
                        .path("/api/roles/permissions")
                        .queryParam("serverID", serverID)
                        .build())
                .header("Authorization", "Bearer " + jwt.getTokenValue())
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<PermissionType>>() {})
                .map(permissions-> permissions.stream().anyMatch(p->p==permission));
    }

    public Mono<Void> canCreateChat(String user1ID, String user2ID, String authID){
        if(user1ID.equals(authID) || user2ID.equals(authID)) return Mono.empty();
        return Mono.error(new NoPermissionException("You are not allowed to create chat with this user."));
    }

    public Mono<Void> canAccessChat(String chatID, String userID) {
        return privateChatRepository.findIfUserIsInChat(chatID, userID)
                .switchIfEmpty(Mono.error(new NoPermissionException("You are not in this chat"))).then();
    }

    public Mono<Void> canEditMessage(String messageID, String userID) {
        return privateMessageRepository.findById(messageID)
                .switchIfEmpty(Mono.error(new NoPermissionException("No message with such ID")))
                .flatMap(message->{
                    if(message.getSenderID().equals(userID)) return Mono.empty();
                    return Mono.error(new NoPermissionException("You are not allowed to edit this message."));
                });
    }






}
