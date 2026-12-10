import { connections } from "../registry.js";
import { channels } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";

export function createDashboardSnapshot(store = defaultDisplayStore) {
  const liveConnections = [...connections.values()].map((item) => ({ oid: item.oid, huid: item.huid, role: item.role, channelId: item.channelId ?? null, doctorHuid: item.doctorHuid ?? null, connected: Boolean(item.socket?.connected), socketId: item.socket?.id ?? null }));
  const displays = store.listDisplays().map((item) => { const live = connections.get(item.oid); return { ...item, connected: Boolean(live?.socket?.connected), socketId: live?.socket?.id ?? null }; });
  const channelRows = [...channels.values()].map((channel) => ({ channelId: channel.channelId, displayOid: channel.display?.oid ?? null, displayHuid: channel.display?.huid ?? null, memberCount: channel.members?.size ?? 0, members: [...(channel.members || [])].map((socket) => ({ socketId: socket.id, oid: socket.data?.oid ?? null, role: socket.data?.role ?? null })) }));
  return { generatedAt: new Date().toISOString(), counters: { liveConnections: liveConnections.length, displays: displays.length, doctors: liveConnections.filter((item) => item.role === "doctor").length, channels: channelRows.length, nextHuid: Math.max(1, ...displays.map((item) => Number(item.huid) + 1), ...liveConnections.map((item) => Number(item.huid) + 1)), nextChannelId: store.peekNextChannelId() }, connections: liveConnections, displays, channels: channelRows };
}
