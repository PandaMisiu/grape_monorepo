package org.mb.userservice.util;

import lombok.RequiredArgsConstructor;
import org.mb.userservice.repository.FriendshipRepository;
import org.mb.userservice.repository.InviteRepository;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class IDValidator {

    private final FriendshipRepository friendshipRepository;
    private final InviteRepository inviteRepository;


    public Mono<Boolean> checkIfFriendshipIDIsTaken(String ID){
        return friendshipRepository.findById(ID).hasElement();
    }

    public Mono<Boolean> checkIfInviteIDIsTaken(String ID){
        return inviteRepository.findById(ID).hasElement();
    }
}
