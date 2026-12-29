package org.mb.server_service.repository;

import org.mb.server_service.model.ChannelGroup;
import org.mb.server_service.model.Server;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

@EnableR2dbcRepositories
public interface ChannelGroupRepository extends ReactiveCrudRepository<ChannelGroup, String> {
    Flux<ChannelGroup> findByServerID(String serverID);
}
