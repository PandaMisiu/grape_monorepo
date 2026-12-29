package org.mb.server_service.repository;

import org.mb.server_service.model.ServerRole;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface ServerRoleRepository extends ReactiveCrudRepository<ServerRole, String> {
    Flux<ServerRole> findAllByServerID(String serverID);

    @Query("SELECT MAX(position) FROM server_role WHERE server_id = :serverID")
    Mono<Integer> findMaxPositionByServerID(String serverID);

    Mono<ServerRole> findByRoleName(String roleName);
    Mono<ServerRole> findByServerIDAndRoleName(String serverID, String roleName);
}
