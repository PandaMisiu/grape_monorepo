package org.mb.messageservice.service;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.messageservice.dto.MessageDTO;
import org.mb.messageservice.model.ServerMessage;
import org.mb.messageservice.repository.ServerMessageRepository;
import org.mb.messageservice.requestBody.ServerMessageBody;
import org.mb.messageservice.util.IDGenerator;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ServerMessageService {
    private final ServerMessageRepository serverMessageRepository;
    private final IDGenerator generator;


    public Mono<MessageDTO> saveChannelMessage(String userID, String channelID, String content) {
        return generator.generateUniqueServerMessageID()
                .flatMap((messageID)-> Mono.just(ServerMessage.builder()
                        .messageID(messageID)
                        .channelID(channelID)
                        .senderID(userID)
                        .content(content.trim())
                        .createdAt(Instant.now())
                        .editedAt(null)
                        .isNew(true)
                        .build()))
                .flatMap((message)->serverMessageRepository.save(message)
                        .then(mapToDTO(message)));
    }

    public Mono<MessageDTO> editChannelMessage(String messageID, String userID, String content) {
        return serverMessageRepository.findById(messageID)
                .flatMap(message -> {
                    if (message == null || !message.getSenderID().equals(userID)) {
                        return Mono.error(new RuntimeException("You are not allowed to edit this message."));
                    }
                    message.setContent(content);
                    message.setEditedAt(Instant.now());
                    return serverMessageRepository.save(message);
                })
                .flatMap(this::mapToDTO);
    }

    public Mono<MessageDTO> deleteChannelMessage(String messageID){
        return serverMessageRepository.findById(messageID)
                .flatMap(message-> serverMessageRepository.delete(message)
                        .then(mapToDTO(message)));
    }

    public Mono<Void> deleteAllChannelMessages(String channelID){
        return serverMessageRepository.deleteByChannelID(channelID);
    }

    public Mono<Void> deleteBatchAllChannelMessages(List<String> channelIDs){
        return serverMessageRepository.deleteAllByChannelIDs(channelIDs);
    }

    public Mono<List<MessageDTO>> fetchChannelMessages(String channelID) {
        return serverMessageRepository.findByChannelID(channelID)
            .flatMap(this::mapToDTO)
            .collectList()
            .map(list -> list.stream()
                    .sorted(Comparator.comparing(MessageDTO::createdAt))
                    .toList()
            );
    }

    private Mono<MessageDTO> mapToDTO(ServerMessage message){
        return Mono.just(MessageDTO.builder()
                .messageID(message.getMessageID())
                .destinationID(message.getChannelID())
                .userID(message.getSenderID())
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .editedAt(message.getEditedAt())
                .build());
    }
}