import { getActiveConnection } from "../registry.js";
import { getChannel } from "../channels/registry.js";
import { transmitChannelMessage } from "../channels/transmitChannelMessage.js";
import { send, sendError } from "../utils/send.js";

export function handleChannelMessage(message, socket) {
  const sender = getActiveConnection(socket);
  if (!sender) return sendError(socket, "connection.initialize.required", "Initialize this connection first.");

  const channelId = Number(message.channelId);
  if (!Number.isSafeInteger(channelId) || channelId < 1) {
    return sendError(socket, "channel.id.invalid", "Provide a positive channelId.");
  }
  if (message.data === undefined) {
    return sendError(socket, "message.data.required", "Provide message data.");
  }

  const channel = getChannel(channelId);
  if (!channel || !channel.members.has(socket)) {
    return sendError(socket, "channel.join.required", "Join this channel before sending a message.");
  }

  const delivered = transmitChannelMessage(channelId, socket, message.data);
  send(socket, {
    type: "channel.message.result",
    delivered: Boolean(delivered),
    channelId
  });
}
