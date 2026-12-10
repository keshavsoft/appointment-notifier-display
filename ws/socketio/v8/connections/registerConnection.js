import { registerConnection } from "../registry.js";
import { ensureChannel } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send } from "../utils/send.js";

export function initializeClient(socket, role, options = {}) {
  if (!["display", "doctor"].includes(role)) {
    return { error: "role.invalid", message: "Role must be display or doctor." };
  }

  if (socket.data.oid) {
    return { error: "connection.already.initialized", message: "This connection is already initialized." };
  }

  const store = options.store || defaultDisplayStore;
  const client = registerConnection(socket, role, { oid: options.oid, store });

  const ready = {
    type: `${role}.ready`,
    oid: client.oid,
    huid: client.huid,
    role
  };

  if (role === "display") {
    ready.nextChannelId = store.peekNextChannelId();
    ready.channelId = client.channelId ?? null;
    ready.doctorHuid = client.doctorHuid ?? null;
    ready.restored = Boolean(client.restored);
  }

  send(socket, ready);

  if (role === "display" && Number.isSafeInteger(client.channelId) && client.channelId >= 1) {
    ensureChannel(client.channelId, client);
    if (client.doctorHuid) {
      send(socket, {
        type: "display.channel.ready",
        channelId: client.channelId,
        doctorHuid: client.doctorHuid,
        restored: true
      });
    }
  }

  return client;
}
