package org.mb.server_service.repository;

import org.mb.server_service.model.Channel;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface ChannelRepository extends ReactiveCrudRepository<Channel, String> {
    Flux<Channel> findByChannelGroupID(String groupID);

    @Query("SELECT COALESCE(MAX(position), 0) FROM channel WHERE channel_group_id = :groupID")
    Mono<Integer> findMaxPositionByChannelGroupID(String groupID);

}
