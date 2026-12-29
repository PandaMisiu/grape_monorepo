package org.mb.userservice.request;

import jakarta.validation.constraints.NotBlank;

public record AcceptInviteBody(
        @NotBlank
        String inviteID,

        @NotBlank
        String user1ID,

        @NotBlank
        String user2ID
) {}
