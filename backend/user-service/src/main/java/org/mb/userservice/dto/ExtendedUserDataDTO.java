package org.mb.userservice.dto;

import lombok.Builder;

@Builder
public record ExtendedUserDataDTO(
        String userID,
        String displayUsername,
        String username,
        String email
) {
}
