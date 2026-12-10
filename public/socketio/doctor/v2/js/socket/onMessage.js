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
  const handler = messageHandlers[message.type];
  if (handler) handler(message);
}
