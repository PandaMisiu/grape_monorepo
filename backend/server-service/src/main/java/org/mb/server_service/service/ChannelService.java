package org.mb.server_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.server_service.dto.ChannelDTO;
import org.mb.server_service.dto.ChannelGroupDTO;
import org.mb.server_service.dto.ChannelOrderDTO;
import org.mb.server_service.dto.GroupOrderDTO;
import org.mb.server_service.model.Channel;
import org.mb.server_service.model.ChannelGroup;
import org.mb.server_service.model.Server;
import org.mb.server_service.model.util.ChannelType;
import org.mb.server_service.repository.ChannelGroupRepository;
import org.mb.server_service.repository.ChannelRepository;
import org.mb.server_service.repository.ServerRepository;
import org.mb.server_service.util.IDGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChannelService {
    private final IDGenerator generator;
    private final ChannelRepository channelRepository;
    private final ChannelGroupRepository channelGroupRepository;
    private final ServerRepository serverRepository;
    private final WebClient webClient;


    public Mono<ChannelGroup> fetchGroupOrThrow(String groupID){
        return channelGroupRepository.findById(groupID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Group not found")));
    }

    public Mono<Channel> fetchChannelOrThrow(String groupID){
        return channelRepository.findById(groupID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Channel not found")));
    }

    public Mono<ChannelDTO> addChannel(String groupID,String serverID, String channelName, ChannelType type) {
        return channelGroupRepository.findById(groupID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel group not found")))
                .flatMap(group -> createChannel(channelName, groupID, type))
                .flatMap(channel -> mapChannelToDTO(channel, serverID));
    }

    public Mono<Void> deleteAllGroupsFromServer(String serverID,Jwt jwt) {
        return channelGroupRepository.findByServerID(serverID)
                .flatMap(group->deleteChannelGroup(group.getGroupID(),jwt))
                .then();
    }

    @Transactional
    public Mono<ChannelGroupDTO> deleteChannelGroup(String groupID, Jwt jwt) {
        return channelGroupRepository.findById(groupID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found")))
                .flatMap(group ->
                        channelRepository.findByChannelGroupID(groupID)
                                .collectList()
                                .flatMap(channels -> {
                                    if (!channels.isEmpty()) {
                                        return batchDeleteChannelMessages(channels.stream().map(Channel::getChannelID).toList(), jwt)
                                                .then(channelRepository.deleteAll(channels))
                                                .then(channelGroupRepository.delete(group));
                                    } else {
                                        return channelGroupRepository.delete(group);
                                    }
                                }).thenReturn(group)
                ).flatMap(group -> mapChannelGroupToDTO(group, new ArrayList<>()));
    }

    public Mono<ChannelDTO> deleteChannel(String channelID,String serverID, Jwt jwt) {
        return channelRepository.findById(channelID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel not found")))
                .flatMap(channel ->
                        deleteChannelMessages(channelID, jwt)
                                .then(channelRepository.delete(channel))
                                .thenReturn(channel)
                ).flatMap(channel -> mapChannelToDTO(channel, serverID));
    }


    public Mono<Void> deleteChannelMessages(String channelID, Jwt jwt) {
        return webClient
                .delete()
                .uri(uriBuilder -> uriBuilder
                        .scheme("http")
                        .host("message-service")
                        .port(8084)
                        .path("/api/messages/channel/delete/all")
                        .queryParam("channelID", channelID)
                        .build())
                .header("Authorization", "Bearer " + jwt.getTokenValue())
                .retrieve()
                .bodyToMono(Void.class);
    }

    public Mono<Void> batchDeleteChannelMessages(List<String> channelIDs, Jwt jwt) {
        return webClient
                .delete()
                .uri(uriBuilder -> uriBuilder
                        .scheme("http")
                        .host("message-service")
                        .port(8084)
                        .path("/api/messages/channel/delete/all-batch")
                        .queryParam("channelIDs", channelIDs)
                        .build())
                .header("Authorization", "Bearer " + jwt.getTokenValue())
                .retrieve()
                .bodyToMono(Void.class);
    }


    public Mono<ChannelGroupDTO> renameChannelGroup(String groupID, String name) {
        return channelGroupRepository.findById(groupID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found")))
                .flatMap(group -> {
                    group.setGroupName(name);
                    return channelGroupRepository.save(group);
                })
                .flatMap(group -> mapChannelGroupToDTO(group, new ArrayList<>()));
    }

    public Mono<ChannelDTO> renameChannel(String channelID, String name, String groupID,String serverID) {
        return channelRepository.findById(channelID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Channel not found")))
                .flatMap(channel -> {
                    channel.setChannelName(name);
                    return channelRepository.save(channel);
                })
                .flatMap(channel -> mapChannelToDTO(channel, serverID));
    }

    public Mono<ChannelGroup> createChannelGroup(String groupName, String serverID) {
        return channelGroupRepository.findByServerID(serverID)
                .map(ChannelGroup::getPosition)
                .defaultIfEmpty(0)
                .reduce(Integer::max)
                .map(maxPos -> maxPos + 1)
                .flatMap(newPosition ->
                        generator.generateUniqueChannelGroupID()
                                .map(groupID -> ChannelGroup.builder()
                                        .groupID(groupID)
                                        .groupName(groupName)
                                        .serverID(serverID)
                                        .createdAt(Instant.now())
                                        .position(newPosition)
                                        .isNew(true)
                                        .build())
                )
                .flatMap(channelGroupRepository::save);
    }


    public Mono<Channel> createChannel(String channelName, String groupID, ChannelType type) {
        return channelRepository.findMaxPositionByChannelGroupID(groupID)
                .map(maxPos -> maxPos + 1)
                .flatMap(newPosition ->
                        generator.generateUniqueChannelID()
                                .map(channelID -> Channel.builder()
                                        .channelID(channelID)
                                        .channelGroupID(groupID)
                                        .channelName(channelName)
                                        .type(type)
                                        .createdAt(Instant.now())
                                        .position(newPosition)
                                        .isNew(true)
                                        .build())
                )
                .flatMap(channelRepository::save);
    }


    public Mono<List<ChannelGroupDTO>> reorderGroupsAndChannels(List<ChannelGroupDTO> newOrder, String serverID) {
        return Flux.fromIterable(newOrder)
                .index()
                .concatMap(tuple ->
                        channelGroupRepository.findById(tuple.getT2().groupID())
                                .switchIfEmpty(Mono.error(new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "Channel group not found: " + tuple.getT2().groupID())))
                                .flatMap(group -> {
                                    group.setPosition(tuple.getT1().intValue() + 1);
                                    return channelGroupRepository.save(group);
                                })
                                .flatMapMany(savedGroup ->
                                        Flux.fromIterable(tuple.getT2().channels())
                                                .index()
                                                .concatMap(channelTuple ->
                                                        channelRepository.findById(channelTuple.getT2().channelID())
                                                                .switchIfEmpty(Mono.error(new ResponseStatusException(
                                                                        HttpStatus.NOT_FOUND, "Channel not found: " + channelTuple.getT2().channelID())))
                                                                .flatMap(channel -> {
                                                                    channel.setChannelGroupID(tuple.getT2().groupID());
                                                                    channel.setPosition(channelTuple.getT1().intValue() + 1);
                                                                    return channelRepository.save(channel);
                                                                })
                                                )
                                                .collectList()
                                                .map(savedChannels->ChannelGroupDTO.builder()
                                                        .serverID(serverID)
                                                        .groupID(savedGroup.getGroupID())
                                                        .groupName(savedGroup.getGroupName())
                                                        .position(savedGroup.getPosition())
                                                        .channels(savedChannels.stream()
                                                                .map(c->ChannelDTO.builder()
                                                                        .serverID(serverID)
                                                                        .channelID(c.getChannelID())
                                                                        .channelName(c.getChannelName())
                                                                        .channelType(c.getType())
                                                                        .groupID(c.getChannelGroupID())
                                                                        .position(c.getPosition())
                                                                        .build())
                                                                .toList()
                                                        )
                                                        .build()
                                                )
                                )
                )
                .collectList();
    }





    public Mono<List<ChannelGroupDTO>> fetchServerChannels(String serverID) {
        return serverRepository.findById(serverID)
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND,"Server not found")))
                .flatMapMany((server -> channelGroupRepository.findByServerID(server.getServerID())))
                .flatMap(group ->
                        channelRepository.findByChannelGroupID(group.getGroupID())
                                .flatMap(channel -> mapChannelToDTO(channel, serverID))
                                .collectList()
                                .flatMap(channels -> mapChannelGroupToDTO(group, channels))
                )
                .collectList();
    }

    public Mono<ChannelDTO> mapChannelToDTO(Channel channel, String serverID){
        return Mono.just(ChannelDTO.builder()
                .channelID(channel.getChannelID())
                .serverID(serverID)
                .channelType(channel.getType())
                .channelName(channel.getChannelName())
                .groupID(channel.getChannelGroupID())
                .position(channel.getPosition())
                .build());
    }

    public Mono<ChannelGroupDTO> mapChannelGroupToDTO(ChannelGroup group, List<ChannelDTO> channels){
        return Mono.just(ChannelGroupDTO.builder()
                .serverID(group.getServerID())
                .groupID(group.getGroupID())
                .groupName(group.getGroupName())
                .channels(channels)
                .position(group.getPosition())
                .build());
    }


}
