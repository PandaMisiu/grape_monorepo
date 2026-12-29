package org.mb.authservice.controllers;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.authservice.dto.TokenDTO;
import org.mb.authservice.model.Token;
import org.mb.authservice.request.ChangePasswordBody;
import org.mb.authservice.request.LoginBody;
import org.mb.authservice.request.RegisterBody;
import org.mb.authservice.response.ApiResponse;
import org.mb.authservice.response.ValidationResponse;
import org.mb.authservice.service.AuthenticationService;
import org.mb.authservice.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;


@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final UserService userService;
    private final AuthenticationService authService;
    private final RSAKey rsaKey;


    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse register(@Valid @RequestBody RegisterBody body) {
        String username = body.username(), password = body.password(),
                displayUsername = body.displayUsername(),email = body.email();
        LocalDate birthDate = body.birthDate();
        userService.registerUser(username,displayUsername,password,email,birthDate);
        return new ApiResponse(true,"Registration successful");
    }

    @PostMapping("/login")
    public Token login(@Valid @RequestBody LoginBody request) {
        String username =  request.username(), password = request.password();
        return authService.login(username, password);
    }

    @PostMapping("/token")
    public Token token(@Valid @RequestBody Token tokenDTO) {
        return authService.token(tokenDTO);
    }

    @GetMapping("/validate")
    public ValidationResponse token(@NotBlank @RequestParam("token") String accessToken) {
        boolean isValid = authService.validateAccessToken(accessToken);
        return ValidationResponse.builder()
                .valid(isValid)
                .roles(authService.getRoles())
                .userID(authService.getSubjectFromAccessToken(accessToken))
                .build();
    }

    @PostMapping("/refresh")
    public TokenDTO refreshToken(@Valid @RequestBody TokenDTO tokenDTO) {
        return authService.refreshToken(tokenDTO);
    }

    @PatchMapping("/password")
    public ApiResponse changePassword(@Valid @RequestBody ChangePasswordBody body) {
        String userID = body.userID().trim(), newPassword = body.newPassword().trim();
        userService.changePassword(userID,newPassword);
        return new ApiResponse(true,"Password changed successfully");
    }


    @GetMapping("/.well-known/jwks.json")
    public Map<String, Object> getJwk() {
        JWKSet jwkSet = new JWKSet(rsaKey.toPublicJWK());
        return jwkSet.toJSONObject();
    }
}
