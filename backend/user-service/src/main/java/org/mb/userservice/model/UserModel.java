package org.mb.userservice.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.domain.Persistable;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.LocalDate;
import java.time.ZonedDateTime;

@Table
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserModel implements Persistable<String> {
    @Id
    @Column("user_id")
    private String userID;

    @Column("display_username")
    private String displayUsername;

    @Column("username")
    private String username;

    @Column("email")
    private String email;

    @Column("birth_date")
    private LocalDate birthDate;

    @Column("phone_number")
    private String phoneNumber;

    @Transient
    private boolean isNew;

    @Override
    public String getId() {
        return userID;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }
}
