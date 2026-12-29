import { clients, servers } from "../ClientRegistry";

export function handleRenameServer(message: string) {
  const { destination, data } = JSON.parse(message);

  for (const [userID, ws] of clients.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          action: "server-rename",
          payload: data,
        })
      );
    }
  }
}

export function handleInviteGenerate(message: string) {
  const { destination, data } = JSON.parse(message);

  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({ action: "server-invite-generate", payload: data })
      );
    }
  }
}

export function handleServerJoin(message: string) {
  const { destination, data } = JSON.parse(message);

  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "server-join", payload: data }));
    }
  }
}

export function handleServerKick(message: string) {
  const { destination, data } = JSON.parse(message);

  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "server-kick", payload: data }));
    }
  }
}
