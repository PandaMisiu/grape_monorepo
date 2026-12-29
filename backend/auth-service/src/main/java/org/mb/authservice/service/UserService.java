package org.mb.authservice.service;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.authservice.exceptions.UserExistsException;
import org.mb.authservice.model.AuthModel;
import org.mb.authservice.repository.AuthRepository;
import org.mb.authservice.request.CreateAccountRequest;
import org.mb.authservice.util.IDGenerator;
import org.mb.authservice.util.Role;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.UserDetailsManager;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final AuthRepository authRepository;
    private final IDGenerator generator;
    private final UserDetailsManager userDetailsManager;
    private final PasswordEncoder passwordEncoder;




    @Transactional
    public void registerUser(String username, String displayUsername, String password, String email, LocalDate birthDate) {
        log.info("DEBUG1");
        ensureUserNotExist(username);

        log.info("GENERATING ID");
        String userID = generator.generateUniqueUserID();
        AuthModel userAuth = AuthModel.builder()
                .userID(userID)
                .username(username)
                .password(password)
                .role(Role.USER)
                .build();

        log.info("ID GENERATED");
        CreateAccountRequest createAccountRequest = CreateAccountRequest.builder()
                .userID(userID)
                .username(username)
                .displayUsername(displayUsername)
                .email(email)
                .birthDate(birthDate)
                .build();

        log.info("REQUEST: {}",createAccountRequest.toString());

        log.info("CREATING USER");
        // CREATE USER IN USER SERVICE
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<CreateAccountRequest> requestEntity = new HttpEntity<>(createAccountRequest, headers);
        RestTemplate restTemplate = new RestTemplate();
        restTemplate.postForObject("http://user-service:8082/api/users", requestEntity, String.class);

        log.info("USER CREATED");
        userDetailsManager.createUser(userAuth);
    }


    public String getUserIDFromUsername(String username){
        AuthModel user = authRepository.findByUsername(username).orElse(null);

        if(user == null){
            throw new RuntimeException("No user with this username");
        }
        else return user.getUserID();
    }

    private void ensureUserNotExist(String username){
        boolean doesUserExists = userDetailsManager.userExists(username);
        if(doesUserExists){
            throw new UserExistsException();
        }
    }

    public void changePassword(String userID, String newPassword){
        AuthModel user = authRepository.findByUserID(userID).orElseThrow(()->new RuntimeException("User with ID: "+userID+" not found"));
        user.setPassword(passwordEncoder.encode(newPassword));
        authRepository.save(user);
    }
}
