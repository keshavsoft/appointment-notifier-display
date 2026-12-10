export function send(socket, payload) {
  if (!socket?.connected) return false;
  socket.emit("message", payload);
  return true;
}

export function sendError(socket, code, message) {
  return send(socket, { type: "system.error", code, message });
}
