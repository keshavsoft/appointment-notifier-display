import { doctorState } from "../state/store.js";
import { handleDoctorReady } from "./handlers/doctorReady.js";
import { handleChannelReady } from "./handlers/channelReady.js";
import { handleMessageResult } from "./handlers/messageResult.js";
import { handleSystemError } from "./handlers/systemError.js";

const messageHandlers = {
  "doctor.ready": handleDoctorReady,
  "doctor.channel.ready": handleChannelReady,
  "channel.message.result": handleMessageResult,
  "system.error": handleSystemError
};

export function onSocketMessage(message) {
  if (!message || typeof message !== "object") return;

  // V2 transport adapter: preserve the original V13 doctor handlers and UI.
  if (message.type === "doctor.display.selected") {
    handleChannelReady({
      channelId: message.displayId,
      displayHuid: message.label || message.displayId?.slice(0, 8),
      displayOid: message.displayId
    });
    return;
  }

  if (message.type === "doctor.token.result") {
    handleMessageResult({ channelId: message.displayId || doctorState.channelId });
    return;
  }

  if (message.type === "system.error" && message.code === "display.unavailable") {
    message = { ...message, code: "display.not.available" };
  }

  const handler = messageHandlers[message.type];
  if (handler) handler(message);
}
