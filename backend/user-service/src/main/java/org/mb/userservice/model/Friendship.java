package org.mb.userservice.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;
import java.time.LocalDate;

@Table("friendship")
@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class Friendship implements Persistable<String> {
    @Id
    @Column("friendship_id")
    private String friendshipID;

    @Column("user_1_id")
    private String userID1;

    @Column("user_2_id")
    private String userID2;

    @Column("created_at")
    private Instant createdAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return friendshipID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
