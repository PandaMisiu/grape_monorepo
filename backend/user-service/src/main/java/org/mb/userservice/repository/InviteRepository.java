package org.mb.userservice.repository;

import org.mb.userservice.model.Invite;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

public interface InviteRepository extends ReactiveCrudRepository<Invite, String> {
    Flux<Invite> findBySenderIDAndReceiverID(String senderID, String receiverID);
    Flux<Invite> findBySenderIDOrReceiverID(String senderID, String receiverID);
}
