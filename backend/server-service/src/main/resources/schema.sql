CREATE TABLE server (
                        server_id VARCHAR PRIMARY KEY,
                        name VARCHAR NOT NULL,
                        owner_id VARCHAR NOT NULL,
                        created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE server_role (
                      role_id VARCHAR PRIMARY KEY,
                      server_id VARCHAR NOT NULL,
                      role_name VARCHAR NOT NULL,
                      position INTEGER NOT NULL,
                      permissions TEXT[]
);

CREATE TABLE member (
                        member_id VARCHAR PRIMARY KEY,
                        server_id VARCHAR NOT NULL,
                        user_id VARCHAR NOT NULL,
                        server_username VARCHAR,
                        roles TEXT[],
                        joined_at TIMESTAMPTZ NOT NULL
);


CREATE TABLE ban (
                      ban_id VARCHAR PRIMARY KEY,
                      server_id VARCHAR NOT NULL,
                      user_id VARCHAR NOT NULL,
                      banned_at TIMESTAMPTZ NOT NULL,
                      banned_by VARCHAR NOT NULL
);

CREATE TABLE channel_group (
                               group_id VARCHAR PRIMARY KEY,
                               server_id VARCHAR NOT NULL,
                               group_name VARCHAR NOT NULL,
                               created_at TIMESTAMPTZ NOT NULL,
                               position INTEGER NOT NULL
);

CREATE TABLE channel (
                         channel_id VARCHAR PRIMARY KEY,
                         channel_group_id VARCHAR NOT NULL,
                         channel_name VARCHAR NOT NULL,
                         type VARCHAR NOT NULL, -- store enum as string
                         created_at TIMESTAMPTZ NOT NULL,
                         position INTEGER NOT NULL
);

CREATE TABLE invite (
                        invite_id VARCHAR PRIMARY KEY,
                        server_id VARCHAR NOT NULL,
                        code VARCHAR NOT NULL,
                        created_by VARCHAR NOT NULL,
                        created_at TIMESTAMPTZ NOT NULL,
                        expires_at TIMESTAMPTZ
);

CREATE TABLE user_server_order (
                        order_id VARCHAR PRIMARY KEY,
                        user_id VARCHAR NOT NULL,
                        server_id VARCHAR NOT NULL,
                        position INTEGER NOT NULL
);

