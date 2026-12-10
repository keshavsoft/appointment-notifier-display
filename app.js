import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/v2/index.js";
import { attachSocketIoServer as attachSocketIoV8 } from "./ws/socketio/v8/attachSocketIoServer.js";
import { attachSocketIoServer as attachSocketIoV1 } from "./ws/v1/attachSocketIoServer.js";
import { attachSocketIoServer as attachSocketIoV2 } from "./ws/v2/attachSocketIoServer.js";

if (process.env.NODE_ENV !== "production" && typeof process.loadEnvFile === "function") {
  try { process.loadEnvFile(); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

const PORT = Number(process.env.PORT) || 3001;
const httpServer = serve({
  fetch: createHttpApp().fetch,
  port: PORT,
  hostname: "0.0.0.0"
});

// Existing V8 remains active and unchanged.
attachSocketIoV8(httpServer, { path: "/socket.io/v8" });

// Existing V1 remains available for older frontends.
attachSocketIoV1(httpServer, { path: "/socket.io/v1" });

// Independent V2 server: no imports or shared state with V1/V8.
attachSocketIoV2(httpServer, { path: "/socket.io/v2" });

httpServer.on("listening", () => {
  console.log(`CareCall server listening on http://0.0.0.0:${PORT}`);
  console.log("Socket.IO V8: /socket.io/v8");
  console.log("Socket.IO V1: /socket.io/v1");
  console.log("Socket.IO V2: /socket.io/v2");
});
