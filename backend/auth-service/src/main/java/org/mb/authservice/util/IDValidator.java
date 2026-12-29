package org.mb.authservice.util;

import lombok.RequiredArgsConstructor;
import org.mb.authservice.model.AuthModel;
import org.mb.authservice.repository.AuthRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class IDValidator {
    private final AuthRepository authRepository;



    public boolean checkIfUserIDIsTaken(String userID) {
        AuthModel user = authRepository.findByUserID(userID).orElse(null);
        return user != null;
    }
}
