package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.MemberDTO;
import org.mb.server_service.dto.ServerJoinDTO;
import org.mb.server_service.model.Invite;
import org.mb.server_service.repository.InviteRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class ServerInviteService {

    private final InviteRepository inviteRepository;
    private final ServerService serverService;
    private final MembersService membersService;
    private final IDGenerator generator;



    public Mono<Invite> fetchInviteByCodeOrThrow(String code){
        return inviteRepository.findByCode(code)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Code is invalid or expired.")));
    }

    public Mono<List<Invite>> fetchServerInvites(String serverID) {
        return serverService.fetchServerOrThrow(serverID)
                .flatMapMany(server -> inviteRepository.findValidInvitesByServerID(server.getServerID()))
                .collectList();
    }


    public Mono<Invite> generateInviteCode(String serverID, String userID, String duration) {
        return serverService.fetchServerOrThrow(serverID)
                .then(Mono.zip(generator.generateUniqueInviteID(), generator.generateUniqueInviteCode()))
                .map(tuple -> {
                    Instant now = Instant.now();
                    Instant expiresAt;
                    if(duration.equals("inf")){
                        expiresAt = null;
                    } else if(duration.equals("3h")) {
                        expiresAt = now.plus(3, ChronoUnit.HOURS);
                    } else {
                        expiresAt = now.plus(1, ChronoUnit.DAYS);
                    }

                    return Invite.builder()
                            .inviteID(tuple.getT1())
                            .serverID(serverID)
                            .code(tuple.getT2())
                            .createdBy(userID)
                            .createdAt(now)
                            .expiresAt(expiresAt)
                            .isNew(true)
                            .build();
                })
                .flatMap(inviteRepository::save);
    }




    public Mono<ServerJoinDTO> joinServerWithCode(String userID, String code) {
        return fetchInviteByCodeOrThrow(code)
                .flatMap(invite -> {
                    if (invite.getExpiresAt() != null && invite.getExpiresAt().isBefore(Instant.now())) {
                        return Mono.error(new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code is expired."));
                    }
                    return serverService.fetchServerOrThrow(invite.getServerID());
                })
                .flatMap(server ->
                        membersService.addServerMember(server.getServerID(), userID)
                                .map(member -> {
                                    MemberDTO memberDTO = MemberDTO.builder()
                                            .memberID(member.getMemberID())
                                            .serverID(member.getServerID())
                                            .userID(userID)
                                            .joinedAt(Instant.now())
                                            .roles(member.getRoles())
                                            .serverUsername(member.getServerUsername())
                                            .build();

                                    return ServerJoinDTO.builder()
                                            .server(server)
                                            .memberDTO(memberDTO)
                                            .build();
                                })
                );
    }



}
