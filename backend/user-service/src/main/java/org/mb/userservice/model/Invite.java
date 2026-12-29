package org.mb.userservice.model;

import lombok.*;
import org.mb.userservice.model.enums.InviteStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;
import java.time.ZonedDateTime;

@Table("invite")
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
@Data
public class Invite implements Persistable<String> {
    @Id
    @Column("invite_id")
    private String inviteID;

    @Column("sender_id")
    private String senderID;

    @Column("receiver_id")
    private String receiverID;

    @Column("status")
    private InviteStatus status;

    @Column("created_at")
    private Instant createdAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return inviteID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
