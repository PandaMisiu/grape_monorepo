package org.mb.messageservice.repository;

import org.mb.messageservice.model.PrivateMessage;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

public interface PrivateMessageRepository extends ReactiveCrudRepository<PrivateMessage, String> {


    Flux<PrivateMessage> findByChatID(String chatID);
}
