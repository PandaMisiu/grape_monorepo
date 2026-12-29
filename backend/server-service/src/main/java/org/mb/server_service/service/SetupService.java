package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.ChannelGroupDTO;
import org.mb.server_service.model.Server;
import org.mb.server_service.model.util.ChannelType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Mono;

import java.util.ArrayList;

@Service
@Slf4j
@RequiredArgsConstructor
public class SetupService {
    private final ServerService serverService;
    private final MembersService membersService;
    private final ChannelService channelService;

    @Transactional
    public Mono<Server> setupServer(String serverName, String ownerID) {
        return serverService.createServer(serverName, ownerID)
                .flatMap(server ->
                        channelService.createChannelGroup("general", server.getServerID())
                                .flatMap(group ->
                                        Mono.when(
                                                channelService.createChannel("text", group.getGroupID(), ChannelType.TEXT),
                                                channelService.createChannel("voice", group.getGroupID(), ChannelType.VOICE)
                                        ).thenReturn(server)
                                )
                )
                .flatMap(server ->
                        membersService.addServerMember(server.getServerID(), ownerID)
                                .thenReturn(server)
                );
    }


    public Mono<ChannelGroupDTO> setupChannelGroup(String groupName, String serverID) {
        return serverService.fetchServerOrThrow(serverID)
                .flatMap(server -> channelService.createChannelGroup(groupName, serverID))
                .flatMap(group -> channelService.mapChannelGroupToDTO(group, new ArrayList<>()));
    }


}
