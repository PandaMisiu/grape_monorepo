package org.mb.authservice.service;

import java.text.MessageFormat;
import java.util.Optional;

import lombok.RequiredArgsConstructor;
import org.mb.authservice.model.AuthModel;
import org.mb.authservice.repository.AuthRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.UserDetailsManager;
import org.springframework.stereotype.Service;


@Service
@RequiredArgsConstructor
public class UserManager implements UserDetailsManager {

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;


    @Override
    public void createUser(UserDetails user) {
        ((AuthModel) user).setPassword(passwordEncoder.encode(user.getPassword()));
        authRepository.save((AuthModel) user);
    }

    @Override
    public void updateUser(UserDetails user) {}

    @Override
    public void deleteUser(String username) {}

    @Override
    public void changePassword(String oldPassword, String newPassword) {}

    @Override
    public boolean userExists(String username) {
        AuthModel user = authRepository.findByUsername(username).orElse(null);
        return user != null;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Optional<AuthModel> userOptional = authRepository.findByUsername(username);

        if (userOptional.isEmpty()) {
            throw new UsernameNotFoundException(MessageFormat.format("User with username {0} not found", username));
        }

        return userOptional.get();
    }

}