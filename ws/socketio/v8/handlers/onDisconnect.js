import { removeFromChannels } from "../channels/registry.js";
import { removeConnection } from "../registry.js";

export function onDisconnect(socket) {
  removeFromChannels(socket);
  removeConnection(socket);
}
