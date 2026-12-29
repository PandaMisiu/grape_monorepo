
CREATE TABLE user_model (
                       user_id VARCHAR PRIMARY KEY,
                       display_username VARCHAR,
                       username VARCHAR UNIQUE NOT NULL,
                       email VARCHAR UNIQUE NOT NULL,
                       birth_date TIMESTAMP NOT NULL,
                       phone_number VARCHAR UNIQUE
);

CREATE TABLE friendship (
                             friendship_id VARCHAR PRIMARY KEY,
                             user_1_id VARCHAR NOT NULL,
                             user_2_id VARCHAR NOT NULL,
                             created_at TIMESTAMP NOT NULL,

                             FOREIGN KEY (user_1_id) REFERENCES user_model(user_id),
                             FOREIGN KEY (user_2_id) REFERENCES user_model(user_id)
);

CREATE TABLE invite (
                         invite_id VARCHAR PRIMARY KEY,
                         sender_id VARCHAR NOT NULL,
                         receiver_id VARCHAR NOT NULL,
                         status VARCHAR NOT NULL,
                         created_at TIMESTAMP NOT NULL,

                         FOREIGN KEY (sender_id) REFERENCES user_model(user_id),
                         FOREIGN KEY (receiver_id) REFERENCES user_model(user_id)
);


