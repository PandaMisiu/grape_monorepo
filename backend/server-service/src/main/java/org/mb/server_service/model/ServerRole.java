package org.mb.server_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.mb.server_service.model.util.PermissionType;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.util.Set;

@Table(name = "server_role")
@AllArgsConstructor
@RequiredArgsConstructor
@Data
@Builder
public class ServerRole implements Persistable<String> {
    @Id
    @Column("role_id")
    private String roleID;
    @Column("server_id")
    private String serverID;
    @Column("role_name")
    private String roleName;
    @Column("position")
    private int position; // hierarchy order
    @Column("permissions")
    private Set<PermissionType> permissions;


    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return roleID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
