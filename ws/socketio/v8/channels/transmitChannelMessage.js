import { findChannelMembers } from "./findChannelMembers.js";

export function transmitChannelMessage(channelId, sender, data) {
  const members = findChannelMembers(channelId);
  if (!members.has(sender)) return false;

  const numericChannelId = Number(channelId);
  const message = {
    type: "channel.message",
    channelId: numericChannelId,
    from: { role: sender.data.role, socketId: sender.id },
    data,
    sentAt: new Date().toISOString()
  };

  // Use the Socket.IO room when available; support socket-like adapters in tests.
  if (typeof sender.to === "function") {
    sender.to(`channel:${numericChannelId}`).emit("message", message);
  } else {
    for (const member of members) {
      if (member !== sender && member.connected) member.emit?.("message", message);
    }
  }
  return message;
}
