package org.mb.authservice.response;

import lombok.Builder;

@Builder
public record ValidationResponse(
    boolean valid,
    String userID,
    String[] roles
){}
