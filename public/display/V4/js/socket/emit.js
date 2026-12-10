import { displayState } from "../state/store.js";

export function emitSocketMessage(payload) {
  if (!displayState.socket?.connected) return false;

  // V2 pairs doctors directly with a display; channel administration messages
  // from the original V13 UI have no equivalent in this transport.
  if (payload?.type === "display.channel.detach" || payload?.type === "display.channel.switch") {
    return false;
  }

  displayState.socket.emit("message", payload);
  return true;
}
