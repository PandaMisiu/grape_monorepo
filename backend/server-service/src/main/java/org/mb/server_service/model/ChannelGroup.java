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

@Table(name = "channel_group")
@RequiredArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class ChannelGroup implements Persistable<String> {
    @Id
    @Column("group_id")
    private String groupID;
    @Column("server_id")
    private String serverID;
    @Column("group_name")
    private String groupName;
    @Column("created_at")
    private Instant createdAt;
    @Column("position")
    private int position;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return groupID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
