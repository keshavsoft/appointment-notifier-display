import { getActiveConnection, removeConnection } from "../registry.js";
import { detachChannel, ensureChannel } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send, sendError } from "../utils/send.js";

export function detachDisplayChannel(socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  const channelId = display.channelId;
  if (channelId) {
    const channel = ensureChannel(channelId, display);
    for (const member of [...(channel?.members || [])]) {
      if (member !== socket) detachChannel(channelId, member);
    }
    ensureChannel(channelId, display);
  }
  const store = options.store || defaultDisplayStore;
  store.clearDoctorForDisplay(display.oid);
  display.doctorHuid = null;
  send(socket, { type: "display.channel.detached", channelId, huid: display.huid });
}

export function switchDisplayChannel(message, socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  const targetChannelId = Number(message?.channelId);
  if (!Number.isSafeInteger(targetChannelId) || targetChannelId < 1) {
    return sendError(socket, "channel.id.invalid", "Enter a valid positive channel number.");
  }

  const store = options.store || defaultDisplayStore;
  const existingOwner = store.getDisplayByChannelId(targetChannelId);
  if (existingOwner && existingOwner.oid !== display.oid) {
    return sendError(socket, "channel.id.in.use", `Channel #${targetChannelId} is already assigned to another Display.`);
  }

  if (display.channelId && display.channelId !== targetChannelId) {
    const oldChannel = ensureChannel(display.channelId, display);
    for (const member of [...(oldChannel?.members || [])]) {
      if (member !== socket) detachChannel(display.channelId, member);
    }
    detachChannel(display.channelId, socket);
  }

  const updated = store.setChannelForDisplay(display.oid, targetChannelId);
  if (!updated) {
    return sendError(socket, "channel.switch.failed", "Unable to switch channel for Display.");
  }

  display.channelId = targetChannelId;
  display.doctorHuid = null;
  ensureChannel(targetChannelId, display);

  send(socket, {
    type: "display.channel.ready",
    channelId: targetChannelId,
    doctorHuid: null
  });
}

export function retireDisplay(socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  if (display.channelId) {
    const channel = ensureChannel(display.channelId, display);
    for (const member of [...(channel?.members || [])]) {
      detachChannel(display.channelId, member);
    }
  }

  const store = options.store || defaultDisplayStore;
  store.deleteDisplay(display.oid);
  removeConnection(socket);
  socket.data.oid = null;

  send(socket, {
    type: "display.retired",
    oid: display.oid,
    huid: display.huid
  });
}
