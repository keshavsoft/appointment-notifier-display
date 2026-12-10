import { Server } from "socket.io";
import { randomUUID } from "node:crypto";

// V2 is a self-contained Socket.IO server. It owns its display/doctor registries;
// no V2/V8 modules or shared server abstractions are imported.
export function attachSocketIoServer(httpServer, options = {}) {
  const io = new Server(httpServer, {
    path: options.path || "/socket.io/v2",
    serveClient: true,
    ...(options.cors ? { cors: options.cors } : {})
  });

  const displays = new Map(); // displayId -> { socket, displayId, label, connectedAt }
  const doctors = new Map();  // socket.id -> { socket, selectedDisplayId }

  const listDisplays = () => [...displays.values()].map(({ displayId, label, connectedAt }) => ({
    displayId, label, connectedAt, online: true
  }));

  const publishDisplays = () => io.to("doctors").emit("message", {
    type: "displays.list", displays: listDisplays()
  });

  const sendError = (socket, code, message) => socket.emit("message", {
    type: "system.error", code, message
  });

  io.on("connection", (socket) => {
    socket.on("message", (message = {}) => {
      if (!message || typeof message !== "object" || Array.isArray(message)) {
        return sendError(socket, "message.invalid", "A message object is required.");
      }

      switch (message.type) {
        case "display.register": {
          const displayId = String(message.displayId || randomUUID()).trim();
          if (displayId.length < 8 || displayId.length > 100) {
            return sendError(socket, "display.id.invalid", "Invalid display ID.");
          }
          const old = displays.get(displayId);
          if (old && old.socket !== socket) old.socket.disconnect(true);
          const label = String(message.label || `Display ${displayId.slice(0, 4)}`).trim().slice(0, 50);
          displays.set(displayId, { socket, displayId, label, connectedAt: new Date().toISOString() });
          socket.data.role = "display";
          socket.data.displayId = displayId;
          socket.emit("message", { type: "display.ready", displayId, label });
          publishDisplays();
          break;
        }

        case "doctor.init": {
          if (socket.data.role && socket.data.role !== "doctor") {
            return sendError(socket, "role.conflict", "This connection is already registered as a display.");
          }
          socket.data.role = "doctor";
          doctors.set(socket.id, { socket, selectedDisplayId: null });
          socket.join("doctors");
          socket.emit("message", { type: "doctor.ready", doctorId: socket.id });
          socket.emit("message", { type: "displays.list", displays: listDisplays() });
          break;
        }

        case "doctor.displays.list": {
          if (socket.data.role !== "doctor") return sendError(socket, "doctor.init.required", "Initialize the doctor connection first.");
          socket.emit("message", { type: "displays.list", displays: listDisplays() });
          break;
        }

        case "doctor.display.select": {
          const doctor = doctors.get(socket.id);
          if (!doctor) return sendError(socket, "doctor.init.required", "Initialize the doctor connection first.");
          const displayId = String(message.displayId || "").trim();
          const display = displays.get(displayId);
          if (!display || !display.socket.connected) return sendError(socket, "display.unavailable", "That display is not currently connected.");
          doctor.selectedDisplayId = displayId;
          socket.emit("message", { type: "doctor.display.selected", displayId, label: display.label });
          break;
        }

        case "doctor.token.send": {
          const doctor = doctors.get(socket.id);
          if (!doctor) return sendError(socket, "doctor.init.required", "Initialize the doctor connection first.");
          const display = displays.get(doctor.selectedDisplayId);
          if (!display || !display.socket.connected) {
            doctor.selectedDisplayId = null;
            return sendError(socket, "display.unavailable", "Select an available display before sending a token.");
          }
          const number = String(message.number ?? "").trim();
          if (!/^\d{1,3}$/.test(number) || Number(number) < 1 || Number(number) > 999) {
            return sendError(socket, "token.invalid", "Enter a token number from 1 to 999.");
          }
          const payload = { type: "display.token", number, sentAt: Date.now(), doctorId: socket.id };
          display.socket.emit("message", payload);
          socket.emit("message", { type: "doctor.token.result", delivered: true, number, displayId: doctor.selectedDisplayId });
          break;
        }

        default:
          sendError(socket, "message.type.unknown", `Unknown message type: ${String(message.type || "")}`);
      }
    });

    socket.on("disconnect", () => {
      if (socket.data.role === "display") {
        const record = displays.get(socket.data.displayId);
        if (record?.socket === socket) displays.delete(socket.data.displayId);
        publishDisplays();
      }
      if (socket.data.role === "doctor") doctors.delete(socket.id);
    });
  });

  return io;
}
