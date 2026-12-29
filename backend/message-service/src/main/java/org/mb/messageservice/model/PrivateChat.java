package org.mb.messageservice.model;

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

@Table("private_chat")
@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class PrivateChat implements Persistable<String> {
    @Id
    @Column("chat_id")
    private String chatID;

    @Column("user_1_id")
    private String userID1;

    @Column("user_2_id")
    private String userID2;

    @Column("last_message_sent_at")
    private Instant lastMessageSentAt;

    @Column("created_at")
    private Instant createdAt;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return chatID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
