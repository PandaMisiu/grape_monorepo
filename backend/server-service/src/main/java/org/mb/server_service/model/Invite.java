package org.mb.server_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Table(name = "invite")
@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class Invite implements Persistable<String> {
    @Id
    @Column("invite_id")
    private String inviteID;
    @Column("server_id")
    private String serverID;
    @Column("code")
    private String code;
    @Column("created_by")
    private String createdBy; // userID
    @Column("created_at")
    private Instant createdAt;
    @Column("expires_at")
    private Instant expiresAt;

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
