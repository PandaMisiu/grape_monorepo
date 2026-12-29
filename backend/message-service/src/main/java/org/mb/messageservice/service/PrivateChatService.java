package org.mb.messageservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.messageservice.dto.PrivateChatCompactDTO;
import org.mb.messageservice.dto.PrivateChatDTO;
import org.mb.messageservice.model.PrivateChat;
import org.mb.messageservice.repository.PrivateChatRepository;
import org.mb.messageservice.util.IDGenerator;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrivateChatService {
    private final PrivateChatRepository privateChatRepository;
    private final IDGenerator generator;

    public Mono<List<PrivateChatCompactDTO>> fetchPrivateChatList(String userID) {
        return privateChatRepository.findAllByUserID(userID)
                .flatMap((privateChat)->mapPrivateChatToCompactDTO(privateChat,userID))
                .collectList();
    }

    public Mono<PrivateChat> getOrCreateChat(String user1ID, String user2ID) {
        log.info("Getting or creating private chat between {} and {}",user1ID,user2ID);
        return createOrFindExistingPrivateChat(user1ID, user2ID)
                .doOnNext(chat->log.info("Created or found private chat: {}",chat));
    }

    private Mono<PrivateChatDTO> mapPrivateChatToDTO(PrivateChat privateChat){
        return Mono.just(PrivateChatDTO.builder()
                .chatID(privateChat.getChatID())
                .user1ID(privateChat.getUserID1())
                .user2ID(privateChat.getUserID2())
                .lastMessageSentAt(privateChat.getLastMessageSentAt())
                .build());
    }

    public Mono<PrivateChatCompactDTO> mapPrivateChatToCompactDTO(PrivateChat privateChat, String userID) {
        String friendID = privateChat.getUserID1().equals(userID)
                ? privateChat.getUserID2()
                : privateChat.getUserID1();

        return Mono.just(PrivateChatCompactDTO.builder()
                .chatID(privateChat.getChatID())
                .friendID(friendID)
                .lastMessageSentAt(privateChat.getLastMessageSentAt())
                .build());
    }


    private Mono<PrivateChat> createOrFindExistingPrivateChat(String user1ID, String user2ID){
        log.info("Creating or finding existing private chat between {} and {}",user1ID,user2ID);
        return privateChatRepository.findPrivateChat(user1ID,user2ID)
                .flatMap((chat)-> {
                    chat.setLastMessageSentAt(Instant.now());
                    return Mono.just(chat);
                })
                .switchIfEmpty(createPrivateChat(user1ID,user2ID));
    }

    private Mono<PrivateChat> createPrivateChat(String user1ID, String user2ID){
        return generator.generateUniquePrivateChatID()
                .map(chatID->
                        PrivateChat.builder()
                                .chatID(chatID)
                                .userID1(user1ID)
                                .userID2(user2ID)
                                .lastMessageSentAt(null)
                                .createdAt(Instant.now())
                                .isNew(true)
                                .build())
                .flatMap(privateChatRepository::save);
    }


    public Mono<PrivateChatDTO> updateLastMessageSent(String chatID){
        return privateChatRepository.findById(chatID)
                .flatMap(chat-> {
                    chat.setLastMessageSentAt(Instant.now());
                    return privateChatRepository.save(chat)
                            .then(mapPrivateChatToDTO(chat));
                });
    }
}










