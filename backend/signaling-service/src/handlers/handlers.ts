import { channels, clients, PMs, servers } from "../ClientRegistry";
import WebSocket from "ws";

export function handleServerEvent(action: string, message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: action, payload: data }));
    }
  }
}

export function handleChannelEvent(action: string, message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = channels.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: action, data }));
    }
  }
}

export function handlePrivateMessageEvent(action: string, message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = PMs.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: action, data }));
    }
  }
}

export function handleEvent(
  registry: Map<string, Set<WebSocket>>,
  action: string,
  message: string
): void;
export function handleEvent(
  registry: Map<string, WebSocket>,
  action: string,
  message: string
): void;
export function handleEvent(
  registry: Map<string, WebSocket> | Map<string, Set<WebSocket>>,
  action: string,
  message: string
) {
  console.log(`Handling event: ${action} with message:`, message);
  const { destination, data } = JSON.parse(message);
  const entry = registry.get(destination);
  if (!entry) return;

  const res = JSON.stringify({ action, payload: data });

  const sockets: Set<WebSocket> =
    entry instanceof Set ? entry : new Set([entry]);

  for (const ws of sockets) {
    if (ws.readyState === WebSocket.OPEN) {
      console.log(`Sending message to ${destination}:`, res);
      ws.send(res);
    }
  }
}

export function handleGlobalEvent(action: string, message: string) {
  const { destination, data } = JSON.parse(message);

  for (const [userID, ws] of clients.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          action,
          payload: data,
        })
      );
    }
  }
}
