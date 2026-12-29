package org.mb.userservice.repository;

import org.mb.userservice.model.UserModel;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Mono;


public interface UserRepository extends ReactiveCrudRepository<UserModel, String> {
    Mono<UserModel> findByUsername(String username);
}
