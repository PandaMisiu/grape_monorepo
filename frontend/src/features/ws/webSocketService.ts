let ws: WebSocket;

export const subscribedChannels: string[] = [];
export const subscribedPMs: string[] = [];

export function setWebSocket(wss: WebSocket) {
  ws = wss;
}

export function getWebSocket() {
  return ws;
}

export function subscribeGlobal(userID: string) {
  console.log("Subscribed to global events");
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        action: "subscribe-global",
        payload: { userID: userID },
      })
    );
  }
}

export function subscribeServer(serverID: string) {
  console.log("Subscribed to server events");
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        action: "subscribe-server",
        payload: { serverID: serverID },
      })
    );
  }
}

export function subscribeChannel(channelID: string, userID: string) {
  console.log("Subscribed to channel events");
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        action: "subscribe-channel",
        payload: { channelID: channelID, userID: userID },
      })
    );
    subscribedChannels.push(channelID);
  }
}

export function subscribePM(chatID: string) {
  console.log("Subscribed to private message events");
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        action: "subscribe-pm",
        payload: { chatID: chatID },
      })
    );
    subscribedPMs.push(chatID);
  }
}
