package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.ServerDTO;
import org.mb.server_service.model.Server;
import org.mb.server_service.repository.ServerRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

import java.time.Instant;

@Slf4j
@RequiredArgsConstructor
@Service
public class ServerService {

    private final ServerRepository serverRepository;
    private final IDGenerator generator;
    private final ChannelService channelService;

    public Mono<Server> fetchServerOrThrow(String serverID){
        return serverRepository.findById(serverID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Server not found")));
    }


    public Mono<Server> createServer(String serverName, String ownerID){
        return generator.generateUniqueServerID()
                .flatMap((serverID->{
                    Server server = Server.builder()
                            .serverID(serverID)
                            .name(serverName)
                            .ownerID(ownerID)
                            .createdAt(Instant.now())
                            .isNew(true)
                            .build();
                    return serverRepository.save(server);
                }));
    }

    public Mono<ServerDTO> renameServer(String serverID, String serverName) {
        return fetchServerOrThrow(serverID)
                .flatMap(server -> {
                    server.setName(serverName);
                    return serverRepository.save(server);
                })
                .flatMap(this::mapServerToDTO);
    }

    @Transactional
    public Mono<ServerDTO> deleteServer(String serverID, Jwt jwt) {
        return fetchServerOrThrow(serverID)
                .flatMap(server -> {
                    if (!server.getOwnerID().equals(jwt.getSubject())) {
                        return Mono.error(new ResponseStatusException(HttpStatus.FORBIDDEN, "Only owner can delete the server"));
                    }

                    return channelService.deleteAllGroupsFromServer(serverID,jwt)
                            .then(serverRepository.delete(server))
                            .thenReturn(server);
                }).flatMap(this::mapServerToDTO);
    }

    private Mono<ServerDTO> mapServerToDTO(Server server){
        return Mono.just(ServerDTO.builder()
                        .serverID(server.getServerID())
                        .name(server.getName())
                        .build());
    }
}
