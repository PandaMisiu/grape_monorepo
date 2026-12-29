package org.mb.server_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RoleReorderDTO(
        @NotBlank
        String roleID,

        @NotNull
        int position
) {}
