package org.mb.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

@Builder
public record TokenDTO(
        @NotBlank
        String accessToken,
        @NotBlank
        String refreshToken
) {
}
