package org.mb.server_service.repository;

import org.mb.server_service.model.Member;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.r2dbc.repository.config.EnableR2dbcRepositories;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@EnableR2dbcRepositories
public interface MemberRepository extends ReactiveCrudRepository<Member, String> {

    Flux<Member> findByUserID(String userID);

    Flux<Member> findByServerID(String serverID);

    Mono<Member> findByServerIDAndUserID(String serverID, String userID);

    @Query("SELECT * FROM member WHERE server_id = :serverID AND :roleID = ANY(roles)")
    Flux<Member> findAllByServerIdAndRoleID(String serverID, String roleID);


}
