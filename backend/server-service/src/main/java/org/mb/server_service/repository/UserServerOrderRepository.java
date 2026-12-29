package org.mb.server_service.repository;

import org.mb.server_service.model.UserServerOrder;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface UserServerOrderRepository extends ReactiveCrudRepository<UserServerOrder, String> {
    Flux<UserServerOrder> findByUserIDOrderByPositionAsc(String userID);
    Mono<UserServerOrder> findByUserIDAndServerID(String userID, String serverID);
}
