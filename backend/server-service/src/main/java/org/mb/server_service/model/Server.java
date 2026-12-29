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

@Table(name = "server")
@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class Server implements Persistable<String> {
    @Id
    @Column("server_id")
    private String serverID;
    @Column("name")
    private String name;
    @Column("owner_id")
    private String ownerID;
    @Column("created_at")
    private Instant createdAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return serverID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
