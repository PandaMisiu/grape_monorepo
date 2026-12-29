package org.mb.messageservice.util;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.security.SecureRandom;
import java.util.function.Function;

@Component
@RequiredArgsConstructor
public class IDGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final IDValidator validator;



    private String generateID(int length) {
        final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder id = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            int index = RANDOM.nextInt(CHARACTERS.length());
            id.append(CHARACTERS.charAt(index));
        }
        return id.toString();
    }

    public Mono<String> generateUniqueID(Function<String, Mono<Boolean>> isTakenFunction, int length) {
        return Mono.defer(() -> {
            String id = generateID(length);
            return isTakenFunction.apply(id)
                    .flatMap(isTaken -> {
                        if (isTaken) {
                            return generateUniqueID(isTakenFunction, length);
                        } else {
                            return Mono.just(id);
                        }
                    });
        });
    }

    public Mono<String> generateUniqueServerMessageID() {
        return generateUniqueID(validator::checkIfServerMessageIDIsTaken,15);
    }

    public Mono<String> generateUniquePrivateMessageID() {
        return generateUniqueID(validator::checkIfPrivateMessageIDIsTaken,15);
    }

    public Mono<String> generateUniquePrivateChatID() {
        return generateUniqueID(validator::checkIfPrivateChatIDIsTaken,15);
    }

}

