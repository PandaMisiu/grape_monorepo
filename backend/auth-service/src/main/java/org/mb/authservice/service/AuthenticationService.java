package org.mb.authservice.service;

import lombok.extern.slf4j.Slf4j;
import org.mb.authservice.dto.TokenDTO;
import org.mb.authservice.model.Token;
import org.mb.authservice.oauth2.KeyUtils;
import org.mb.authservice.oauth2.TokenGenerator;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.BearerTokenAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@Slf4j
public class AuthenticationService {
    public AuthenticationService(DaoAuthenticationProvider daoAuthenticationProvider,
                                 TokenGenerator tokenGenerator,
                                 @Qualifier("jwtRefreshTokenAuthProvider")
                                 JwtAuthenticationProvider refreshTokenAuthProvider,
                                 @Qualifier("jwtAccessTokenDecoder")
                                 JwtDecoder jwtAccessTokenDecoder,
                                 @Qualifier("jwtRefreshTokenDecoder")
                                 JwtDecoder jwtRefreshTokenDecoder,
                                 KeyUtils keyUtils) {
        this.daoAuthenticationProvider = daoAuthenticationProvider;
        this.tokenGenerator = tokenGenerator;
        this.refreshTokenAuthProvider = refreshTokenAuthProvider;
        this.jwtAccessTokenDecoder = jwtAccessTokenDecoder;
        this.jwtRefreshTokenDecoder = jwtRefreshTokenDecoder;
        this.keyUtils = keyUtils;
    }

    private final DaoAuthenticationProvider daoAuthenticationProvider;
    private final TokenGenerator tokenGenerator;
    private final JwtAuthenticationProvider refreshTokenAuthProvider;
    private final JwtDecoder jwtAccessTokenDecoder;
    private final JwtDecoder jwtRefreshTokenDecoder;
    private final KeyUtils keyUtils;

    public Token login(String username, String password) {
        Authentication authentication = daoAuthenticationProvider
                .authenticate(UsernamePasswordAuthenticationToken
                        .unauthenticated(username, password));

        return tokenGenerator.createToken(authentication);
    }

    public Token token(Token tokenDTO){
        Authentication authentication = refreshTokenAuthProvider.authenticate(new BearerTokenAuthenticationToken(tokenDTO.getRefreshToken()));
        Jwt jwt = (Jwt) authentication.getCredentials();

        return tokenGenerator.createToken(authentication);
    }

    public TokenDTO refreshToken(TokenDTO tokenDTO) {
        String refreshToken = tokenDTO.refreshToken();
        Jwt jwt = jwtRefreshTokenDecoder.decode(refreshToken);
        Authentication authentication = refreshTokenAuthProvider.authenticate(new BearerTokenAuthenticationToken(refreshToken));
        Instant now = Instant.now(), expiresAt = jwt.getExpiresAt();

        if (expiresAt != null && Duration.between(now, expiresAt).toDays() < 7) {
            // NEW REFRESH TOKEN
            Token token = tokenGenerator.createToken(authentication);
            return TokenDTO.builder()
                    .accessToken(token.getAccessToken())
                    .refreshToken(token.getRefreshToken())
                    .build();
        } else {
            // REUSE REFRESH TOKEN
            String newAccessToken = tokenGenerator.createAccessToken(authentication);
            return TokenDTO.builder()
                    .accessToken(newAccessToken)
                    .refreshToken(tokenDTO.refreshToken())
                    .build();
        }
    }

    public boolean validateAccessToken(String token) {
        try {
            jwtAccessTokenDecoder.decode(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    public String getSubjectFromAccessToken(String token) {
        Jwt jwt = jwtAccessTokenDecoder.decode(token);
        return jwt.getSubject();
    }


    public String[] getRoles() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null) {
            List<String> roles = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .toList();

            return roles.toArray(new String[0]);
        } else {
            return new String[0];
        }
    }
}
