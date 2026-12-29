package org.mb.server_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Table(name = "ban")
@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class Ban implements Persistable<String> {
    @Id
    @Column("ban_id")
    private String banID;
    @Column("server_id")
    private String serverID;
    @Column("user_id")
    private String userID;
    @Column("banned_by")
    private String bannedBy;
    @Column("banned_at")
    private Instant bannedAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return banID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
