package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.MemberDTO;
import org.mb.server_service.dto.ServerKickDTO;
import org.mb.server_service.dto.ServerOrderDTO;
import org.mb.server_service.model.Member;
import org.mb.server_service.model.Server;
import org.mb.server_service.model.UserServerOrder;
import org.mb.server_service.repository.MemberRepository;
import org.mb.server_service.repository.ServerRepository;
import org.mb.server_service.repository.UserServerOrderRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Slf4j
@Service
@RequiredArgsConstructor
public class MembersService {

    private final IDGenerator generator;
    private final MemberRepository membersRepository;
    private final ServerRepository serverRepository;
    private final UserServerOrderRepository userServerOrderRepository;
    private final ServerService serverService;

    public Mono<Member> fetchMemberOrThrow(String memberID){
        return membersRepository.findById(memberID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Member not found")));
    }


    public Mono<Member> fetchMemberByUserIDAndServerIDOrThrow(String userID,String serverID){
        return membersRepository.findByServerIDAndUserID(serverID,userID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"User is not in the server")));
    }


    public Mono<Member> addServerMember(String serverID, String userID) {
        return membersRepository.findByServerIDAndUserID(serverID, userID)
                .hasElement()
                .flatMap(exists -> {
                    if (exists) {
                        return Mono.error(new ResponseStatusException(HttpStatus.CONFLICT, "User is already a member of this server"));
                    }
                    return Mono.empty();
                })
                .then(addServerForUserOrder(userID, serverID))
                .then(generator.generateUniqueMemberID())
                .flatMap(memberID -> {
                    Member member = Member.builder()
                            .memberID(memberID)
                            .serverID(serverID)
                            .userID(userID)
                            .roles(new ArrayList<>())
                            .joinedAt(Instant.now())
                            .isNew(true)
                            .build();
                    return membersRepository.save(member);
                });
    }

    public Mono<Void> addServerForUserOrder(String userID, String serverID) {
        return userServerOrderRepository.findByUserIDOrderByPositionAsc(userID)
                .count()
                .flatMap(count -> generator.generateUniqueUserServerOrderID()
                        .flatMap(orderID->{
                            UserServerOrder order = UserServerOrder.builder()
                                    .orderID(orderID)
                                    .userID(userID)
                                    .serverID(serverID)
                                    .position(count.intValue())
                                    .isNew(true)
                                    .build();
                            return userServerOrderRepository.save(order);
                        }))
                .then();
    }

    public Mono<Void> removeServerForUserOrder(String userID, String serverID) {
        return userServerOrderRepository.findByUserIDAndServerID(userID,serverID)
                .flatMap(userServerOrderRepository::delete)
                .then();
    }

    public Mono<Void> updateOrder(String userID, List<ServerOrderDTO> serverOrder) {
        return Flux.fromIterable(serverOrder)
                .concatMap(order -> userServerOrderRepository.findByUserIDAndServerID(userID, order.serverID())
                        .flatMap(existing -> {
                            existing.setPosition(order.position());
                            log.info("Updating order for user {} and server {} to {}", userID, order.serverID(), order.position());
                            return userServerOrderRepository.save(existing);
                        }))
                .then();
    }



    public Mono<List<Server>> getUserServers(String userID) {
        return userServerOrderRepository.findByUserIDOrderByPositionAsc(userID)
                .flatMapSequential(order -> serverRepository.findById(order.getServerID()))
                .collectList();
    }


    public Mono<List<MemberDTO>> fetchAllServerMembers(String serverID) {
        return membersRepository.findByServerID(serverID)
                .flatMap(this::mapMemberToDTO)
                .collectList();
    }

    public Mono<ServerKickDTO> kickMember(String serverID, String userID) {
        return serverService.fetchServerOrThrow(serverID)
                .flatMap(server -> fetchMemberByUserIDAndServerIDOrThrow(userID, serverID))
                .flatMap(member ->
                        membersRepository.delete(member)
                                .then(removeServerForUserOrder(userID, serverID))
                                .then(mapMemberToDTO(member))
                )
                .map(memberDTO ->
                        ServerKickDTO.builder()
                        .serverID(serverID)
                        .member(memberDTO)
                        .build());
    }

    public Mono<MemberDTO> changeServerUsername(String serverID, String userID,String newUsername) {
        return membersRepository.findByServerIDAndUserID(serverID,userID)
                .switchIfEmpty(Mono.error(new NoSuchElementException("User is not a member of this server")))
                .flatMap(member -> {
                    member.setServerUsername(newUsername);
                    return membersRepository.save(member);
                })
                .flatMap(this::mapMemberToDTO);
    }

    private Mono<MemberDTO> mapMemberToDTO(Member member){
        return Mono.just(MemberDTO.builder()
                .memberID(member.getMemberID())
                .serverID(member.getServerID())
                .userID(member.getUserID())
                .joinedAt(member.getJoinedAt())
                .roles(member.getRoles())
                .serverUsername(member.getServerUsername())
                .build());
    }


}
