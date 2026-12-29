package org.mb.authservice.util;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
@RequiredArgsConstructor
public class IDGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private final IDValidator validator;


    private String generateUserID() {
        final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        final int ID_LENGTH = 15;

        StringBuilder userId = new StringBuilder(ID_LENGTH);
        for (int i = 0; i < ID_LENGTH; i++) {
            int index = RANDOM.nextInt(CHARACTERS.length());
            userId.append(CHARACTERS.charAt(index));
        }
        return userId.toString();
    }

    public String generateUniqueUserID() {
        String userID;
        do {
            userID = generateUserID();
        } while (validator.checkIfUserIDIsTaken(userID));
        return userID;
    }
}
