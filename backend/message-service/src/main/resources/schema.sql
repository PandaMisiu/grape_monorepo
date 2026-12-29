CREATE TABLE server_message (
     message_id   VARCHAR PRIMARY KEY,
     channel_id   VARCHAR NOT NULL,
     sender_id    VARCHAR NOT NULL,
     content      VARCHAR NOT NULL,
     created_at   TIMESTAMPTZ NOT NULL,
     edited_at    TIMESTAMPTZ
);

CREATE TABLE private_message (
      message_id   VARCHAR PRIMARY KEY,
      chat_id      VARCHAR NOT NULL,
      sender_id    VARCHAR NOT NULL,
      content      VARCHAR NOT NULL,
      created_at   TIMESTAMPTZ NOT NULL,
      edited_at    TIMESTAMPTZ
);

CREATE TABLE private_chat (
      chat_id VARCHAR PRIMARY KEY,
      user_1_id VARCHAR NOT NULL,
      user_2_id VARCHAR NOT NULL,
      last_message_sent_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL
);

