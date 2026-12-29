import { servers } from "../ClientRegistry";

export function handleCreateChannelGroup(message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({ action: "channel-group-create", payload: data })
      );
    }
  }
}

export function handleDeleteChannelGroup(message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({ action: "channel-group-delete", payload: data })
      );
    }
  }
}

export function handleRenameChannelGroup(message: string) {
  console.log(message);
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({ action: "channel-group-rename", payload: data })
      );
    }
  }
}

// CHANNEL

export function handleCreateChannel(message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "channel-create", payload: data }));
    }
  }
}

export function handleDeleteChannel(message: string) {
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "channel-delete", payload: data }));
    }
  }
}

export function handleRenameChannel(message: string) {
  console.log(message);
  const { destination, data } = JSON.parse(message);
  const subs = servers.get(destination);
  if (!subs) return;

  for (const ws of subs) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "channel-rename", payload: data }));
    }
  }
}
