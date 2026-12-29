package org.mb.userservice.dto;

import lombok.Builder;

@Builder
public record FriendshipDTO(
        String friendshipID,
        String user1ID,
        String user2ID
) {

}
