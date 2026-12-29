import { createClient } from "redis";
import { handleEvent, handleGlobalEvent } from "./handlers/handlers";
import { channels, clients, PMs, servers } from "./ClientRegistry";

const pub = createClient({ url: "redis://redis:6379" });
const sub = createClient({ url: "redis://redis:6379" });

export async function initPubSub() {
  await pub.connect();
  await sub.connect();

  const subscriptions: {
    channel: Array<string>;
    private: Array<string>;
    server: Array<string>;
    client: Array<string>;
    global: Array<string>;
  } = {
    channel: [
      "channel-message-send",
      "channel-message-edit",
      "channel-message-delete",
    ],
    private: [
      "private-message-send",
      "private-message-edit",
      "private-message-delete",
      "private-chat-update",
    ],
    server: [
      "server-rename",
      "server-delete",
      "server-invite-generate",
      "server-join",
      "server-kick",
      "server-ban",
      "server-unban",
      "server-leave",
      "server-username-change",
      "server-role-create",
      "server-role-assign",
      "server-role-take",
      "server-role-edit",
      "server-role-delete",
      "server-role-reorder",
      "channel-create",
      "channel-delete",
      "channel-rename",
      "channel-group-create",
      "channel-group-delete",
      "channel-group-rename",
      "channel-reorder",
    ],
    client: [
      "friend-remove",
      "friend-invite-send",
      "friend-invite-accept",
      "friend-invite-reject",
      "friend-private-chat-create",
    ],
    global: ["user-data-update"],
  };

  for (const event of subscriptions.channel) {
    await sub.subscribe(event, (message: string) =>
      handleEvent(channels, event, message)
    );
  }

  for (const event of subscriptions.private) {
    await sub.subscribe(event, (message: string) =>
      handleEvent(PMs, event, message)
    );
  }

  for (const event of subscriptions.server) {
    await sub.subscribe(event, (message: string) =>
      handleEvent(servers, event, message)
    );
  }

  for (const event of subscriptions.client) {
    await sub.subscribe(event, (message: string) =>
      handleEvent(clients, event, message)
    );
  }

  for (const event of subscriptions.global) {
    await sub.subscribe(event, (message: string) =>
      handleGlobalEvent(event, message)
    );
  }
}
