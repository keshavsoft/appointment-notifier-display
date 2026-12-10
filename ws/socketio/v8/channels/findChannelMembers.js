import { getChannel } from "./registry.js";

export function findChannelMembers(channelId) {
  return getChannel(channelId)?.members || new Set();
}
