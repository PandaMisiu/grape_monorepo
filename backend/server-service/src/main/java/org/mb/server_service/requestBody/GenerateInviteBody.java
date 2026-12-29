package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Builder;

@Builder
public record GenerateInviteBody(
        @NotBlank
        String serverID,
        @NotBlank
        String userID,
        @NotBlank
        @Pattern(regexp = "3h|1d|inf", message = "Duration must be one of [3h, 1d, inf]")
        String duration
){}
