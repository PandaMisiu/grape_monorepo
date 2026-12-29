package org.mb.userservice.dto;

import lombok.Builder;

@Builder
public record FriendshipInviteDTO(String inviteID, FriendshipDTO friendshipDTO) {}
