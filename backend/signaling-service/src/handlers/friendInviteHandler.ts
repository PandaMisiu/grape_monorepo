import WebSocket from "ws";
import { clients } from "../ClientRegistry";

export function handleSendFriendInvite(message: string) {
  const parsed = JSON.parse(message);
  const sub1 = clients.get(parsed.senderID);
  const sub2 = clients.get(parsed.receiverID);

  const targets = new Set([sub1, sub2]);

  for (const client of targets) {
    if (client?.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({ action: "friend-invite-send", payload: parsed })
      );
    }
  }
}

export function handleAcceptFriendInvite(message: string) {
  const parsed = JSON.parse(message);
  console.log(parsed);
  const sub1 = clients.get(parsed.friendshipDTO.user1ID);
  const sub2 = clients.get(parsed.friendshipDTO.user2ID);

  const targets = new Set([sub1, sub2]);

  for (const client of targets) {
    if (client?.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({ action: "friend-invite-accept", payload: parsed })
      );
    }
  }
}

export function handleCancelFriendInvite(message: string) {
  const parsed = JSON.parse(message);
  const { senderID, receiverID, inviteID } = parsed;

  const sub1 = clients.get(senderID);
  const sub2 = clients.get(receiverID);

  const targets = new Set([sub1, sub2]);

  for (const client of targets) {
    if (client?.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({ action: "friend-invite-cancel", payload: inviteID })
      );
    }
  }
}

export function handleDeclineFriendInvite(message: string) {
  const parsed = JSON.parse(message);
  const { senderID, receiverID, inviteID } = parsed;

  const sub1 = clients.get(senderID);
  const sub2 = clients.get(receiverID);

  const targets = new Set([sub1, sub2]);

  for (const client of targets) {
    if (client?.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({ action: "friend-invite-decline", payload: inviteID })
      );
    }
  }
}
