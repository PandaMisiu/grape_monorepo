package org.mb.server_service.repository;

import org.mb.server_service.model.Invite;
import org.mb.server_service.model.Server;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface InviteRepository extends ReactiveCrudRepository<Invite, String> {
    Flux<Invite> findByServerID(String serverID);

    @Query("SELECT * FROM invite WHERE server_id = :serverID AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)")
    Flux<Invite> findValidInvitesByServerID(@Param("serverID") String serverID);

    Mono<Invite> findByCode(String code);
}
