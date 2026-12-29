package org.mb.userservice.repository;

import org.mb.userservice.model.Friendship;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface FriendshipRepository extends ReactiveCrudRepository<Friendship, String> {
    Mono<Friendship> findByUserID1AndUserID2(String userID1, String userID2);

    Flux<Friendship> findAllByUserID1OrUserID2(String userID1, String userID2);

    @Query("SELECT * FROM friendship WHERE (user_1_id = :user1ID AND user_2_id = :user2ID) OR (user_1_id = :user2ID AND user_2_id = :user1ID)")
    Mono<Friendship> findFriendship(@Param("user1ID") String user1ID, @Param("user2ID") String user2ID);
}
