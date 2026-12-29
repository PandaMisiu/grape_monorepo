package org.mb.authservice.request;

import lombok.Builder;

@Builder
public record LogoutRequest(
        String userID
) {}
