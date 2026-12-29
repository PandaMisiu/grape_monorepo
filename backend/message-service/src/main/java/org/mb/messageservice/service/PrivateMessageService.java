package org.mb.messageservice.service;

import lombok.RequiredArgsConstructor;
import org.mb.messageservice.dto.MessageDTO;
import org.mb.messageservice.model.PrivateMessage;
import org.mb.messageservice.model.ServerMessage;
import org.mb.messageservice.repository.PrivateMessageRepository;
import org.mb.messageservice.requestBody.PrivateMessageBody;
import org.mb.messageservice.util.IDGenerator;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrivateMessageService {
    private final PrivateMessageRepository privateMessageRepository;
    private final IDGenerator generator;

    public Mono<MessageDTO> savePrivateMessage(String chatID, String senderID, String content) {

        return generator.generateUniquePrivateMessageID()
                .flatMap((messageID)-> Mono.just(PrivateMessage.builder()
                        .messageID(messageID)
                        .chatID(chatID)
                        .senderID(senderID)
                        .content(content.trim())
                        .createdAt(Instant.now())
                        .editedAt(null)
                        .isNew(true)
                        .build()))
                .flatMap((message)->privateMessageRepository.save(message)
                        .then(mapToDTO(message)));
    }

    public Mono<MessageDTO> editPrivateMessage(String messageID, String userID, String content) {
        return privateMessageRepository.findById(messageID)
                .flatMap(message -> {
                    if (message == null || !message.getSenderID().equals(userID)) {
                        return Mono.error(new RuntimeException("You are not allowed to edit this message."));
                    }
                    message.setContent(content);
                    message.setEditedAt(Instant.now());
                    return privateMessageRepository.save(message);
                })
                .flatMap(this::mapToDTO);
    }

    public Mono<MessageDTO> deletePrivateMessage(String messageID){
        return privateMessageRepository.findById(messageID)
                .flatMap(message-> privateMessageRepository.deleteById(messageID)
                        .then(mapToDTO(message)));
    }

    public Mono<List<MessageDTO>> fetchPrivateMessages(String chatID) {
        return privateMessageRepository.findByChatID(chatID)
                .flatMap(this::mapToDTO)
                .collectList()
                .map(list -> list.stream()
                        .sorted(Comparator.comparing(MessageDTO::createdAt))
                        .toList()
                );
    }

    private Mono<MessageDTO> mapToDTO(PrivateMessage message){
        return Mono.just(MessageDTO.builder()
                .messageID(message.getMessageID())
                .destinationID(message.getChatID())
                .userID(message.getSenderID())
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .editedAt(message.getEditedAt())
                .build());
    }



}
