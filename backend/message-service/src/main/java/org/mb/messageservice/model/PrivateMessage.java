package org.mb.messageservice.model;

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
import java.time.ZonedDateTime;

@Table
@NoArgsConstructor
@Data
@Builder
@AllArgsConstructor
public class PrivateMessage implements Persistable<String> {

    @Id
    @Column("message_id")
    private String messageID;

    @Column("chat_id")
    private String chatID;

    @Column("sender_id")
    private String senderID;

    @Column("content")
    private String content;

    @Column("created_at")
    private Instant createdAt;

    @Column("edited_at")
    private Instant editedAt;


    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return messageID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
