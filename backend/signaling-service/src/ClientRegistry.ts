import WebSocket from "ws";

export const clients = new Map<string, WebSocket>();
export const channels = new Map<string, Set<WebSocket>>();
export const servers = new Map<string, Set<WebSocket>>();
export const PMs = new Map<string, Set<WebSocket>>();

export function cleanUp(ws: WebSocket) {
  for (const set of [channels, PMs, servers]) {
    for (const [id, group] of set.entries()) {
      group.delete(ws);
      if (group.size === 0) set.delete(id);
    }
  }
  for (const [userID, client] of clients.entries()) {
    if (client === ws) {
      clients.delete(userID);
    }
  }
}
