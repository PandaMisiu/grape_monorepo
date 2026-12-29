package org.mb.server_service.util;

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

    public Mono<String> generateUniqueServerID() {
        return generateUniqueID(validator::checkIfServerIDIsTaken, 15);
    }

    public Mono<String> generateUniqueChannelGroupID() {
        return generateUniqueID(validator::checkIfChannelGroupIDIsTaken, 15);
    }

    public Mono<String> generateUniqueChannelID() {
        return generateUniqueID(validator::checkIfChannelIDIsTaken, 15);
    }

    public Mono<String> generateUniqueMemberID() {
        return generateUniqueID(validator::checkIfMemberIDIsTaken, 15);
    }

    public Mono<String> generateUniqueInviteID() {
        return generateUniqueID(validator::checkIfInviteIDIsTaken, 15);
    }

    public Mono<String> generateUniqueInviteCode() {
        return generateUniqueID(validator::checkIfInviteCodeIsTaken, 6);
    }

    public Mono<String> generateUniqueBanID() {
        return generateUniqueID(validator::checkIfBanIDIsTaken, 15);
    }

    public Mono<String> generateUniqueServerRoleID() {
        return generateUniqueID(validator::checkIfServerRoleIDIsTaken, 15);
    }

    public Mono<String> generateUniqueUserServerOrderID() {
        return generateUniqueID(validator::checkIfUserServerOrderIDIsTaken, 15);
    }



}
