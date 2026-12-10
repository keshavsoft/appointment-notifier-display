import { getConnection } from "../registry.js";

export function listAvailableChannels(store, findConnection = getConnection) {
  if (!store || typeof store.listDisplays !== "function") return [];

  return store.listDisplays()
    .map((record) => {
      const live = findConnection(record.oid);
      if (!live || live.role !== "display" || !live.socket?.connected) return null;

      const channelId = Number(record.channelId ?? live.channelId);
      if (!Number.isSafeInteger(channelId) || channelId < 1) return null;

      return {
        channelId,
        displayHuid: Number(record.huid ?? live.huid) || null,
        displayOid: record.oid,
        isPaired: Boolean(record.doctorHuid ?? live.doctorHuid),
        doctorHuid: record.doctorHuid ?? live.doctorHuid ?? null,
        status: "available"
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.channelId - b.channelId);
}
