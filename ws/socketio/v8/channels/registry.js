export const channels = new Map();

export function ensureChannel(channelId, display) {
  const numericId = Number(channelId);
  let channel = channels.get(numericId);
  if (!channel) {
    channel = { channelId: numericId, display, members: new Set() };
    channels.set(numericId, channel);
  } else {
    channel.display = display;
  }

  if (display?.socket) {
    channel.members.add(display.socket);
    display.socket.join(`channel:${numericId}`);
  }
  return channel;
}

export function joinChannel(channelId, socket) {
  const channel = channels.get(Number(channelId));
  if (!channel) return null;
  channel.members.add(socket);
  socket.join(`channel:${channel.channelId}`);
  return channel;
}

export function getChannel(channelId) {
  return channels.get(Number(channelId)) || null;
}

export function removeFromChannels(socket) {
  for (const [channelId, channel] of channels) {
    channel.members.delete(socket);
    if (channel.members.size === 0) channels.delete(channelId);
  }
}

export function detachChannel(channelId, socket) {
  const numericId = Number(channelId);
  const channel = channels.get(numericId);
  if (!channel) return;
  if (socket) {
    channel.members.delete(socket);
    socket.leave(`channel:${numericId}`);
  }
  if (channel.display?.socket === socket) {
    channel.display = null;
  }
  if (channel.members.size === 0) {
    channels.delete(numericId);
  }
}

export function resetChannels() {
  channels.clear();
}
