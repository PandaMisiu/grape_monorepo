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

@Table("user_server_order")
@AllArgsConstructor
@RequiredArgsConstructor
@Data
@Builder
public class UserServerOrder implements Persistable<String> {
    @Id
    @Column("order_id")
    private String orderID;
    @Column("user_id")
    private String userID;
    @Column("server_id")
    private String serverID;
    @Column("position")
    private int position;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return orderID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
