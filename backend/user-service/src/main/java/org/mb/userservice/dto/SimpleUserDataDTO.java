package org.mb.userservice.dto;

import lombok.Builder;

@Builder
public record SimpleUserDataDTO(
    String userID,
    String displayUsername,
    String username
){}
