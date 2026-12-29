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
import java.util.List;

@Table(name = "member")
@AllArgsConstructor
@RequiredArgsConstructor
@Builder
@Data
public class Member implements Persistable<String> {
    @Id
    @Column("member_id")
    private String memberID;
    @Column("server_id")
    private String serverID;
    @Column("user_id")
    private String userID;

    @Column("server_username")
    private String serverUsername;

    // only roles id
    @Column("roles")
    private List<String> roles;

    @Column("joined_at")
    private Instant joinedAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return memberID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
