package org.mb.server_service.util;

import lombok.RequiredArgsConstructor;
import org.mb.server_service.repository.*;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class IDValidator {

    private final ServerRepository serverRepository;
    private final ChannelGroupRepository channelGroupRepository;
    private final ChannelRepository channelRepository;
    private final MemberRepository memberRepository;
    private final InviteRepository inviteRepository;
    private final BanRepository banRepository;
    private final ServerRoleRepository serverRoleRepository;
    private final UserServerOrderRepository userServerOrderRepository;

    public Mono<Boolean> checkIfServerIDIsTaken(String id) {
        return serverRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfChannelGroupIDIsTaken(String id) {
        return channelGroupRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfChannelIDIsTaken(String id) {
        return channelRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfMemberIDIsTaken(String id) {
        return memberRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfInviteIDIsTaken(String id) {
        return inviteRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfInviteCodeIsTaken(String code) {
        return inviteRepository.findByCode(code).hasElement();
    }

    public Mono<Boolean> checkIfBanIDIsTaken(String id) {
        return banRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfServerRoleIDIsTaken(String id) {
        return serverRoleRepository.findById(id).hasElement();
    }

    public Mono<Boolean> checkIfUserServerOrderIDIsTaken(String id) {
        return userServerOrderRepository.findById(id).hasElement();
    }
}
