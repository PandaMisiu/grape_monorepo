package org.mb.server_service.requestBody;

import jakarta.validation.constraints.NotBlank;
import lombok.Builder;

@Builder
public record JoinServerBody(

    @NotBlank
    String code
){}
