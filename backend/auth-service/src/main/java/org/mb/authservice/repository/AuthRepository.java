package org.mb.authservice.repository;

import org.mb.authservice.model.AuthModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthRepository extends JpaRepository<AuthModel, String> {
    boolean existsByUsername(String username);
    Optional<AuthModel> findByUsername(String username);
    Optional<AuthModel> findByUserID(String userID);
}
