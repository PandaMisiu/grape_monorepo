import WebSocket from "ws";
import { clients } from "../ClientRegistry";

export function handleRemoveFriend(message: string) {
  const parsed = JSON.parse(message);
  const { friendshipID, user1ID, user2ID } = parsed;
  const sub1 = clients.get(user1ID);
  const sub2 = clients.get(user2ID);

  const targets = new Set([sub1, sub2]);

  for (const client of targets) {
    if (client?.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({ action: "friend-remove", payload: friendshipID })
      );
    }
  }
}
