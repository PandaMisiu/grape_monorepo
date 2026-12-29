package org.mb.messageservice.repository;

import org.mb.messageservice.model.PrivateChat;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface PrivateChatRepository extends ReactiveCrudRepository<PrivateChat, String> {
    @Query("SELECT * FROM private_chat WHERE (user_1_id = :user1ID AND user_2_id = :user2ID) OR (user_1_id = :user2ID AND user_2_id = :user1ID)")
    Mono<PrivateChat> findPrivateChat(@Param("user1ID") String user1ID, @Param("user2ID") String user2ID);

    @Query("SELECT * FROM private_chat WHERE chat_id=:chatID AND (user_1_id =:userID OR user_2_id =:userID)")
    Mono<PrivateChat> findIfUserIsInChat(@Param("chatID") String chatID, @Param("userID") String userID);

    @Query("SELECT * FROM private_chat WHERE user_1_id = :userID OR user_2_id = :userID")
    Flux<PrivateChat> findAllByUserID(@Param("userID") String userID);

}
