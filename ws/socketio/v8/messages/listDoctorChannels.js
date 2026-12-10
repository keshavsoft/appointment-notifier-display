import { getActiveConnection } from "../registry.js";
import { listAvailableChannels } from "../channels/listAvailableChannels.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send, sendError } from "../utils/send.js";

export function listDoctorChannels(socket, options = {}) {
  const doctor = getActiveConnection(socket, ["doctor"]);
  if (!doctor) {
    return sendError(socket, "doctor.initialize.required", "Initialize Doctor first.");
  }

  const store = options.store || defaultDisplayStore;
  const channels = listAvailableChannels(store, options.getConnection);
  return send(socket, {
    type: "doctor.channels.list.result",
    channels,
    requestedBy: doctor.huid,
    generatedAt: new Date().toISOString()
  });
}
