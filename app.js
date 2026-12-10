import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/v2/index.js";
import { attachSocketIoServer as attachSocketIoV8 } from "./ws/socketio/v8/attachSocketIoServer.js";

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

// Only the highest Socket.IO server version is attached.
attachSocketIoV8(httpServer, { path: "/socket.io/v8" });

httpServer.on("listening", () => {
  console.log(`CareCall server listening on http://0.0.0.0:${PORT}`);
  console.log("Socket.IO V8: /socket.io/v8");
});
