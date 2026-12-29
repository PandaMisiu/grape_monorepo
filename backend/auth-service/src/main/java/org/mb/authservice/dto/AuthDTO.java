package org.mb.authservice.dto;



import lombok.Builder;
import lombok.Data;
import org.mb.authservice.model.AuthModel;

@Builder
@Data
public class AuthDTO {
    private String id;
    private String username;

    public static AuthDTO from(AuthModel user) {
        return AuthDTO.builder()
                .id(user.getUserID())
                .username(user.getUsername())
                .build();
    }
}