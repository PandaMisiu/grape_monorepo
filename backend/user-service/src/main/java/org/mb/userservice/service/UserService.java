package org.mb.userservice.service;

import lombok.*;
import org.mb.userservice.dto.ExtendedUserDataDTO;
import org.mb.userservice.model.UserModel;
import org.mb.userservice.repository.UserRepository;
import org.mb.userservice.request.CreatePrivateChat;
import org.mb.userservice.request.CreateUserRequest;
import org.mb.userservice.dto.SimpleUserDataDTO;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final WebClient webClient;

    public Mono<UserModel> findUserOrThrow(String userID) {
        return userRepository.findById(userID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found")));
    }

    public Mono<UserModel> findUserByUsernameOrThrow(String userID) {
        return userRepository.findByUsername(userID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found")));
    }

    private Mono<Boolean> isAtLeast13YearsOld(LocalDate birthDate) {
        return Mono.just(Period.between(birthDate, LocalDate.now()).getYears() >= 13);
    }

    public Mono<UserModel> createUserFromRequest(CreateUserRequest request) {
        return isAtLeast13YearsOld(request.birthDate())
                .flatMap(valid -> {
                    if (!valid) {
                        return Mono.error(new ResponseStatusException(
                                HttpStatus.BAD_REQUEST, "Must be at least 13 years old"));
                    }
                    UserModel user = UserModel.builder()
                            .userID(request.userID().trim())
                            .username(request.username().trim())
                            .displayUsername(request.displayUsername().trim())
                            .email(request.email().trim())
                            .birthDate(request.birthDate())
                            .isNew(true)
                            .build();
                    return userRepository.save(user);
                });
    }


    public Mono<SimpleUserDataDTO> fetchSimpleUserData(String userID){
        return findUserOrThrow(userID)
                .flatMap(user->
                    Mono.just(SimpleUserDataDTO.builder()
                    .userID(user.getUserID())
                    .displayUsername(user.getDisplayUsername())
                    .username(user.getUsername())
                    .build()));
    }

    public Mono<ExtendedUserDataDTO> fetchExtendedUserData(String userID){
        return findUserOrThrow(userID)
                .flatMap(user->
                    Mono.just(ExtendedUserDataDTO.builder()
                    .userID(user.getUserID())
                    .displayUsername(user.getDisplayUsername())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .build()));
    }

    public Mono<UserModel> fetchFullUserData(String userID){
        return findUserOrThrow(userID);
    }

    public Mono<List<SimpleUserDataDTO>> fetchSimpleUserDataBatch(List<String> userIDs){
        return userRepository.findAllById(userIDs)
                .collectList()
                .map(users -> users.stream()
                    .map(user -> new SimpleUserDataDTO(
                            user.getUserID(),
                            user.getDisplayUsername(),
                            user.getUsername()
                    ))
                    .toList());
    }

    public Mono<UserModel> updateUserData(String userID, String displayUsername, String username, String email) {
        return findUserOrThrow(userID)
                .map(user -> {
                    user.setDisplayUsername(displayUsername);
                    user.setUsername(username);
                    user.setEmail(email);
                    return user;
                })
                .flatMap(userRepository::save);
    }

    public Mono<Void> createPrivateChat(String user1ID, String user2ID, Jwt jwt) {
        CreatePrivateChat body = CreatePrivateChat.builder()
                .user1ID(user1ID)
                .user2ID(user2ID)
                .build();

        return webClient.post()
                .uri(uriBuilder -> uriBuilder
                        .scheme("http")
                        .host("message-service")
                        .port(8084)
                        .path("/api/messages/chat")
                        .build())
                .header("Authorization", "Bearer " + jwt.getTokenValue())
                .bodyValue(body)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<>() {});
    }
}
