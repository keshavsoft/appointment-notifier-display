import { removeFromChannels } from "./channels/registry.js";
import { randomUUID } from "node:crypto";
import { defaultDisplayStore } from "./storage/displayStore.js";

export const connections = new Map();

export function registerConnection(socket, role, options = {}) {
  const store = options.store || defaultDisplayStore;

  if (role === "display") {
    const requestedOid = String(options.oid || "").trim();
    const stored = requestedOid ? store.getDisplay(requestedOid) : null;
    const displayRecord = stored
      ? (store.ensureDisplayChannel(stored.oid) || stored)
      : store.createDisplay(randomUUID());

    const existingLive = connections.get(displayRecord.oid);
    if (existingLive && existingLive.socket !== socket) {
      removeFromChannels(existingLive.socket);
      existingLive.socket.data.oid = null;
      existingLive.socket.disconnect?.(true);
    }

    const live = {
      socket,
      oid: displayRecord.oid,
      huid: displayRecord.huid,
      role: "display",
      channelId: displayRecord.channelId,
      doctorHuid: displayRecord.doctorHuid,
      restored: Boolean(stored)
    };
    connections.set(live.oid, live);
    socket.data.oid = live.oid;
    socket.data.role = "display";
    return live;
  }

  const record = {
    socket,
    oid: randomUUID(),
    huid: store.allocateHuid(),
    role,
    channelId: null
  };
  connections.set(record.oid, record);
  socket.data.oid = record.oid;
  socket.data.role = role;
  return record;
}

export function getConnection(oid) {
  return connections.get(String(oid || "").trim()) || null;
}

export function getActiveConnection(socket, roles = []) {
  const record = getConnection(socket?.data?.oid);
  if (!record || record.socket !== socket || !socket.connected) return null;
  if (roles.length && !roles.includes(record.role)) return null;
  return record;
}

export function removeConnection(socket) {
  const record = getActiveConnection(socket);
  if (!record) return null;
  connections.delete(record.oid);
  return record;
}

export function resetConnections() {
  connections.clear();
}
