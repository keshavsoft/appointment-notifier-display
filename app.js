import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/v2/index.js";
import { attachSocketIoServer as attachSocketIoV8 } from "./ws/socketio/v8/attachSocketIoServer.js";
import { attachSocketIoServer as attachSocketIoV1 } from "./ws/v1/attachSocketIoServer.js";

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

// New direct-display V1 runs beside V8 on its own endpoint.
attachSocketIoV1(httpServer, { path: "/socket.io/v1" });

httpServer.on("listening", () => {
  console.log(`CareCall server listening on http://0.0.0.0:${PORT}`);
  console.log("Socket.IO V8: /socket.io/v8");
  console.log("Socket.IO V1: /socket.io/v1");
});
