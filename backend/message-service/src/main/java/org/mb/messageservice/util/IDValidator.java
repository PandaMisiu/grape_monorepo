package org.mb.messageservice.util;

import lombok.RequiredArgsConstructor;
import org.mb.messageservice.model.PrivateMessage;
import org.mb.messageservice.repository.PrivateChatRepository;
import org.mb.messageservice.repository.PrivateMessageRepository;
import org.mb.messageservice.repository.ServerMessageRepository;
import org.mb.messageservice.model.ServerMessage;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class IDValidator {

    private final ServerMessageRepository serverMessageRepository;
    private final PrivateMessageRepository privateMessageRepository;
    private final PrivateChatRepository privateChatRepository;


    public Mono<Boolean> checkIfServerMessageIDIsTaken(String ID){
        return serverMessageRepository.findById(ID).hasElement();
    }

    public Mono<Boolean> checkIfPrivateMessageIDIsTaken(String ID){
        return privateMessageRepository.findById(ID).hasElement();
    }

    public Mono<Boolean> checkIfPrivateChatIDIsTaken(String ID){
        return privateChatRepository.findById(ID).hasElement();
    }
}