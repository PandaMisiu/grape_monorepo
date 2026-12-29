package org.mb.server_service.requestBody;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CreateServerBody(
        @NotBlank
        @Pattern(regexp = "^[a-zA-Z0-9\\-&*#%^@_.]{1,50}$")
        String serverName
){}
