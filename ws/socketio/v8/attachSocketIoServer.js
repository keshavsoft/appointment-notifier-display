import { Server } from "socket.io";
import { dispatchMessage } from "./core/messageDispatcher.js";
import { onDisconnect } from "./handlers/onDisconnect.js";
import { defaultDisplayStore } from "./storage/displayStore.js";
import { createDashboardSnapshot } from "./monitoring/dashboardSnapshot.js";

export function attachSocketIoServer(httpServer, options = {}) {
  const io = new Server(httpServer, {
    path: options.path || "/socket.io",
    serveClient: true,
    ...(options.cors ? { cors: options.cors } : {})
  });

  const store = options.store || defaultDisplayStore;
  const serverOptions = { ...options, store };
  const publishSnapshot = () => io.emit("dashboard.snapshot", createDashboardSnapshot(store));

  io.on("connection", (socket) => {
    socket.on("dashboard.watch", () => {
      socket.emit("dashboard.snapshot", createDashboardSnapshot(store));
    });

    socket.on("message", (message) => {
      try {
        dispatchMessage(message, socket, serverOptions);
      } catch (error) {
        socket.emit("message", {
          type: "system.error",
          code: "server.message.failed",
          message: error instanceof Error ? error.message : "Unexpected server error."
        });
      } finally {
        publishSnapshot();
      }
    });

    socket.on("disconnect", () => {
      onDisconnect(socket);
      publishSnapshot();
    });
  });

  return io;
}
