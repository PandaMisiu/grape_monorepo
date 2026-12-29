package org.mb.messageservice.repository;

import org.mb.messageservice.model.ServerMessage;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;


public interface ServerMessageRepository extends ReactiveCrudRepository<ServerMessage, String> {
    Flux<ServerMessage> findByChannelID(String channelID);
    Mono<Void> deleteByChannelID(String channelID);
    @Query("DELETE FROM server_message WHERE channel_id IN (:channelIDs)")
    Mono<Void> deleteAllByChannelIDs(List<String> channelIDs);

}
