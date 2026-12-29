package org.mb.userservice.request;

import lombok.Builder;

@Builder
public record CreatePrivateChat(
        String user1ID,
        String user2ID
) {
}
