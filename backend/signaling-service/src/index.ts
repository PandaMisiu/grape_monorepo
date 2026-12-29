import express from "express";
import http from "http";
import WebSocket, { WebSocketServer } from "ws";
import { cleanUp } from "./ClientRegistry";
import { initPubSub } from "./PubSubHandler";
import { handleWSMessage } from "./WebSocketRouter";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

function heartbeat() {
  // @ts-ignore
  this.isAlive = true;
}

wss.on("connection", (ws) => {
  console.log("WebSocket client connected");

  // @ts-ignore
  ws.isAlive = true;

  ws.on("pong", heartbeat);

  ws.on("message", (data) => {
    try {
      handleWSMessage(ws, data.toString());
    } catch (err) {
      console.error("WS message error", err);
    }
  });

  ws.on("close", () => {
    cleanUp(ws);
    console.log("WebSocket client disconnected");
  });
});

const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    // @ts-ignore
    if (ws.isAlive === false) {
      console.log("Terminating dead WS");
      cleanUp(ws);
      return ws.terminate();
    }

    // @ts-ignore
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on("close", () => clearInterval(interval));

// -------------------------------------

// initPubSub()
//   .then(() => {
//     server.listen(3000, () => console.log("WebSocket server running on :3000"));
//   })
//   .catch(console.error);

const PORT = process.env.PORT || 3000;

initPubSub()
  .then(() => {
    server.listen(PORT, () =>
      console.log(`WebSocket server running on :${PORT}`)
    );
  })
  .catch(console.error);
