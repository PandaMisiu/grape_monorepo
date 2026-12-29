package org.mb.userservice.dto;

import lombok.Builder;
import org.mb.userservice.model.enums.InviteStatus;

@Builder
public record InviteDTO(
        String inviteID,
        String senderID,
        String receiverID,
        InviteStatus status) {
}
