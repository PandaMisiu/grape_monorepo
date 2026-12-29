package org.mb.userservice.controllers;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.userservice.dto.ExtendedUserDataDTO;
import org.mb.userservice.dto.SimpleUserDataDTO;
import org.mb.userservice.model.UserModel;
import org.mb.userservice.request.CreateUserRequest;
import org.mb.userservice.request.UpdateUserDataBody;
import org.mb.userservice.response.ApiResponse;
import org.mb.userservice.response.WebSocketMessage;
import org.mb.userservice.service.RedisPublisher;
import org.mb.userservice.service.UserService;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {
    
    private final UserService userService;
    private final RedisPublisher redisPublisher;

    @PostMapping
    public Mono<ApiResponse> createUser(@Valid @RequestBody CreateUserRequest request) {

        return userService.createUserFromRequest(request)
                .thenReturn(new ApiResponse(true, "Registration successful"));
    }

    @GetMapping("/simple/{userID}")
    public Mono<SimpleUserDataDTO> getSimpleUserData(@NotBlank @PathVariable String userID){
        return userService.fetchSimpleUserData(userID);
    }

    @GetMapping("/extended/{userID}")
    public Mono<ExtendedUserDataDTO> getExtendedUserData(@NotBlank @PathVariable String userID){
        return userService.fetchExtendedUserData(userID);
    }

    @GetMapping("/full/{userID}")
    public Mono<UserModel> getFullUserData(@NotBlank @PathVariable String userID){
        return userService.fetchFullUserData(userID);
    }

    @GetMapping("/simple")
    public Mono<List<SimpleUserDataDTO>> getSimpleUserDataBatch(@RequestParam List<String> ids) {
        return userService.fetchSimpleUserDataBatch(ids);
    }

    @PutMapping
    public Mono<ApiResponse> updateUserData(@Valid @RequestBody UpdateUserDataBody body){
        String userID = body.userID().trim(), displayUsername = body.displayUsername().trim(), username = body.username().trim(), email = body.email().trim();

        return userService.updateUserData(userID,displayUsername,username,email)
                .map(user->SimpleUserDataDTO.builder()
                        .userID(user.getUserID())
                        .displayUsername(user.getDisplayUsername())
                        .username(user.getUsername())
                        .build()
                )
                .flatMap(dto->redisPublisher.publish("user-data-update",new WebSocketMessage<>("",dto)))
                        .thenReturn(new ApiResponse(true,"Data updated"));
    }


}
