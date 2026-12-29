import WebSocket from "ws";
import { channels, PMs } from "../ClientRegistry";

export function handlePrivateMessage(message: string) {
  const { destination, ...payload } = JSON.parse(message);
  const subs = PMs.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "private-message-create", payload }));
    }
  }
}

export function handleChannelMessage(message: string) {
  const { destination, ...payload } = JSON.parse(message);
  const subs = channels.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "channel-message-create", payload }));
    }
  }
}
