package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.BanDTO;
import org.mb.server_service.dto.ServerDTO;
import org.mb.server_service.model.Ban;
import org.mb.server_service.model.Server;
import org.mb.server_service.repository.BanRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class BanService {

    private final BanRepository banRepository;
    private final ServerService serverService;
    private final MembersService membersService;
    private final IDGenerator generator;


    public Mono<Ban> fetchBanByUserIDAndServerIDOrThrow(String userID,String serverID){
        return banRepository.findByUserIDAndServerID(userID,serverID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"User is not banned in this server")));
    }

    public Mono<Boolean> isUserBanned(String userID, String serverID) {
        return banRepository.findByUserIDAndServerID(userID, serverID)
                .hasElement();
    }


    public Mono<List<Ban>> fetchServerBans(String serverID) {
        return serverService.fetchServerOrThrow(serverID)
                .flatMapMany((server -> banRepository.findByServerID(server.getServerID())))
                .collectList();
    }


    public Mono<BanDTO> banMember(String serverID, String userID, String bannedBy) {
        return membersService.kickMember(serverID,userID)
                    .then(
                        generator.generateUniqueBanID()
                        .flatMap(banID-> {
                            Ban ban = Ban.builder()
                                    .banID(banID)
                                    .serverID(serverID)
                                    .userID(userID)
                                    .bannedBy(bannedBy)
                                    .bannedAt(Instant.now())
                                    .isNew(true)
                                    .build();
                            return banRepository.save(ban)
                                    .then(membersService.removeServerForUserOrder(userID, serverID))
                                    .thenReturn(ban);
                        })
                                .flatMap(this::mapBanToDTO));
    }

    public Mono<BanDTO> unbanMember(String serverID, String userID) {
        return fetchBanByUserIDAndServerIDOrThrow(userID,serverID)
                    .flatMap(ban-> banRepository.delete(ban)
                                        .then(mapBanToDTO(ban)));
    }

    private Mono<BanDTO> mapBanToDTO(Ban ban){
        return Mono.just(BanDTO.builder()
                        .banID(ban.getBanID())
                        .userID(ban.getUserID())
                        .serverID(ban.getServerID())
                        .bannedBy(ban.getBannedBy())
                        .bannedAt(ban.getBannedAt())
                        .build());
    }
}
