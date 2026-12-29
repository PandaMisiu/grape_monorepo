import WebSocket from "ws";
import { channels, clients, PMs, servers } from "./ClientRegistry";

export function handleWSMessage(ws: WebSocket, data: string) {
  try {
    const message = JSON.parse(data.toString());

    switch (message.action) {
      case "subscribe-global": {
        const { userID } = message.payload;
        clients.set(userID, ws);
        console.log("GLOBAL SUB");
        ws.send(JSON.stringify({ info: `Subscribed to global` }));
        break;
      }

      case "subscribe-server": {
        const { serverID } = message.payload;
        const set = servers.get(serverID) ?? new Set();
        set.add(ws);
        servers.set(serverID, set);
        console.log("SERVER SUB");
        ws.send(JSON.stringify({ info: `Subscribed to server` }));
        break;
      }

      case "subscribe-channel": {
        const { channelID } = message.payload;
        const set = channels.get(channelID) ?? new Set();
        set.add(ws);
        channels.set(channelID, set);
        ws.send(
          JSON.stringify({ info: `Subscribed to channel - ${channelID}` })
        );
        break;
      }

      case "subscribe-pm": {
        const { chatID } = message.payload;
        const set = PMs.get(chatID) ?? new Set();
        set.add(ws);
        PMs.set(chatID, set);
        ws.send(JSON.stringify({ info: `Subscribed to PM` }));
        break;
      }
    }
  } catch (err) {
    console.error("WS message parse error:", err);
  }
}
