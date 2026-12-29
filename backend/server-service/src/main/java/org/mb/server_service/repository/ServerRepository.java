package org.mb.server_service.repository;

import org.mb.server_service.model.Server;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface ServerRepository extends ReactiveCrudRepository<Server, String> {
}
