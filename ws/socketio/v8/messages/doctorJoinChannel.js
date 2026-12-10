import { getActiveConnection, getConnection } from "../registry.js";
import { ensureChannel, joinChannel, detachChannel } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send, sendError } from "../utils/send.js";

export function doctorJoinChannel(message, socket, options = {}) {
  const doctor = getActiveConnection(socket, ["doctor"]);
  if (!doctor) return sendError(socket, "doctor.initialize.required", "Initialize Doctor first.");
  const store = options.store || defaultDisplayStore;
  const requestedChannelId = Number(message.channelId);
  const hasChannelId = Number.isSafeInteger(requestedChannelId) && requestedChannelId > 0;
  const oid = String(message.oid || message.uuid || "").trim();
  let displayRecord = null;
  if (hasChannelId) {
    displayRecord = store.getDisplayByChannelId(requestedChannelId);
    if (!displayRecord) return sendError(socket, "channel.not.found", `No Display is registered for Channel #${requestedChannelId}.`);
  } else if (oid) {
    displayRecord = store.getDisplay(oid);
    if (!displayRecord) return sendError(socket, "display.not.available", "The Display OID is not registered.");
  } else {
    return sendError(socket, "channel.target.required", "Provide a Display UUID or Channel ID.");
  }
  const display = getConnection(displayRecord.oid);
  if (!display || display.role !== "display" || !display.socket.connected) {
    return sendError(socket, "display.not.available", "The selected Display is currently offline.");
  }
  // Validate the destination before detaching the current pairing. A failed switch
  // therefore leaves the Doctor connected to the existing Display.
  const previousChannelId = Number(doctor.channelId);
  if (previousChannelId && previousChannelId !== Number(displayRecord.channelId)) {
    detachChannel(previousChannelId, socket);
  }

  const persisted = store.assignChannelToDisplay(display.oid, doctor.huid);
  const channelId = persisted?.channelId;
  if (!channelId) return sendError(socket, "channel.assign.failed", "Unable to assign channel for Display.");
  display.channelId = channelId;
  display.doctorHuid = doctor.huid;
  ensureChannel(channelId, display);
  joinChannel(channelId, socket);
  doctor.channelId = channelId;
  doctor.displayOid = display.oid;
  doctor.displayHuid = display.huid;
  send(display.socket, { type: "display.channel.ready", channelId, doctorHuid: doctor.huid });
  send(socket, { type: "doctor.channel.ready", channelId, displayHuid: display.huid, displayOid: display.oid });
}
