import { doctorState } from "../state/store.js";

export function emitSocketMessage(payload) {
  if (!doctorState.socket?.connected) return false;
  doctorState.socket.emit("message", payload);
  return true;
}
