import { doctorState } from "../state/store.js";

export function emitSocketMessage(payload) {
  if (!doctorState.socket?.connected) return false;

  // V2 transport adapter: keep the original V13 doctor UI/business contract.
  if (payload?.type === "doctor.channel.join") {
    const displayId = String(payload.oid || payload.channelId || "").trim();
    if (!displayId) return false;
    doctorState.socket.emit("message", { type: "doctor.display.select", displayId });
    return true;
  }

  if (payload?.type === "channel.message") {
    const number = payload.data?.number ?? payload.data?.token;
    doctorState.socket.emit("message", { type: "doctor.token.send", number });
    return true;
  }

  doctorState.socket.emit("message", payload);
  return true;
}
