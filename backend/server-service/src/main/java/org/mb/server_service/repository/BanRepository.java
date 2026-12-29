package org.mb.server_service.repository;

import org.mb.server_service.model.Ban;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface BanRepository extends ReactiveCrudRepository<Ban, String> {
    Flux<Ban> findByServerID(String serverID);
    Mono<Ban> findByUserIDAndServerID(String userID, String serverID);
}
