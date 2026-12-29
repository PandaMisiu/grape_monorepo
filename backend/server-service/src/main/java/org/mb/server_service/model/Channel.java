package org.mb.server_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.mb.server_service.model.util.ChannelType;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Table(name = "channel")
@RequiredArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class Channel implements Persistable<String> {
    @Id
    @Column("channel_id")
    private String channelID;
    @Column("channel_group_id")
    private String channelGroupID;
    @Column("channel_name")
    private String channelName;
    @Column("type")
    private ChannelType type;
    @Column("created_at")
    private Instant createdAt;
    @Column("position")
    private int position;


    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return channelID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
