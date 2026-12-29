package org.mb.userservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.userservice.dto.FriendshipDTO;
import org.mb.userservice.dto.FriendshipInviteDTO;
import org.mb.userservice.dto.InviteDTO;
import org.mb.userservice.model.Friendship;
import org.mb.userservice.model.Invite;
import org.mb.userservice.model.UserModel;
import org.mb.userservice.model.enums.InviteStatus;
import org.mb.userservice.repository.FriendshipRepository;
import org.mb.userservice.repository.InviteRepository;
import org.mb.userservice.repository.UserRepository;
import org.mb.userservice.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;
import reactor.util.function.Tuples;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InviteService {
    private final IDGenerator generator;
    private final UserRepository userRepository;
    private final UserService userService;
    private final InviteRepository inviteRepository;
    private final FriendshipRepository friendshipRepository;

    public Mono<Invite> findInviteOrThrow(String inviteID){
        return inviteRepository.findById(inviteID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Invite not found")));
    }

    public Mono<List<InviteDTO>> fetchFriendInvites(String userID) {
        return inviteRepository.findBySenderIDOrReceiverID(userID, userID)
                .filter(invite -> invite.getStatus() == InviteStatus.PENDING)
                .map(invite ->
                        InviteDTO.builder()
                                .inviteID(invite.getInviteID())
                                .senderID(invite.getSenderID())
                                .receiverID(invite.getReceiverID())
                                .status(invite.getStatus())
                                .build())
                .collectList();
    }


    public Mono<InviteDTO> createInvite(String senderID, String receiverUsername) {
        return userService.findUserByUsernameOrThrow(receiverUsername)
                .flatMap(receiver-> {
                    if(receiver.getUserID().equals(senderID)) return Mono.error(new RuntimeException("You cannot invite yourself"));
                    return Mono.just(receiver);
                })
                .flatMap(receiver->friendshipRepository.findFriendship(senderID,receiver.getUserID())
                        .flatMap(friendship -> Mono.<UserModel>error(new RuntimeException("Users are already friends")))
                        .switchIfEmpty(
                            inviteRepository.findBySenderIDAndReceiverID(senderID, receiver.getUserID())
                                    .filter(invite -> invite.getStatus() == InviteStatus.PENDING)
                                    .collectList()
                                    .flatMap(invites->{
                                        if(!invites.isEmpty()) return Mono.error(new RuntimeException("Invite already exists"));
                                        return Mono.just(receiver);
                                    })
                        )
                )
                .flatMap(receiver-> generator.generateUniqueInviteID()
                        .map(inviteID->Invite.builder()
                                .inviteID(inviteID)
                                .senderID(senderID)
                                .receiverID(receiver.getUserID())
                                .status(InviteStatus.PENDING)
                                .createdAt(Instant.now())
                                .isNew(true)
                                .build()))
                .flatMap(inviteRepository::save)
                .map(invite -> InviteDTO.builder()
                        .inviteID(invite.getInviteID())
                        .senderID(senderID)
                        .receiverID(invite.getReceiverID())
                        .status(invite.getStatus())
                        .build());
    }

    public Mono<FriendshipInviteDTO> acceptInvite(String inviteID) {
        return findInviteOrThrow(inviteID)
                .flatMap(invite ->
                        generator.generateUniqueFriendshipID()
                                .flatMap(friendshipID -> {
                                    Friendship friendship = Friendship.builder()
                                            .friendshipID(friendshipID)
                                            .userID1(invite.getReceiverID())
                                            .userID2(invite.getSenderID())
                                            .createdAt(Instant.now())
                                            .isNew(true)
                                            .build();

                                    return friendshipRepository.save(friendship)
                                            .then(Mono.just(Tuples.of(invite, friendshipID)));
                                })
                )
                .flatMap(tuple -> {
                    Invite invite = tuple.getT1();
                    String friendshipID = tuple.getT2();

                    invite.setStatus(InviteStatus.ACCEPTED);

                    return inviteRepository.save(invite)
                            .map(savedInvite -> Tuples.of(savedInvite, friendshipID));
                })
                .map(tuple -> {
                    Invite invite = tuple.getT1();
                    String friendshipID = tuple.getT2();

                    FriendshipDTO dto = FriendshipDTO.builder()
                            .friendshipID(friendshipID)
                            .user1ID(invite.getSenderID())
                            .user2ID(invite.getReceiverID())
                            .build();
                    return FriendshipInviteDTO.builder()
                            .inviteID(inviteID)
                            .friendshipDTO(dto)
                            .build();
                });
    }


    public Mono<InviteDTO> rejectInvite(String inviteID) {
        return findInviteOrThrow(inviteID)
                .flatMap(invite -> {
                    invite.setStatus(InviteStatus.REJECTED);
                    return inviteRepository.save(invite);
                })
                .map(invite -> InviteDTO.builder()
                        .inviteID(inviteID)
                        .senderID(invite.getSenderID())
                        .receiverID(invite.getReceiverID())
                        .build());
    }
}
