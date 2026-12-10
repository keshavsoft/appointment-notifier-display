import { registerDisplay, detachDisplay, switchDisplay, retireDisplayConnection } from "../displays/operations.js";
import { registerDoctor, joinDoctorToChannel } from "../doctors/operations.js";
import { transmitChannelMessage } from "../channels/operations.js";
import { listDoctorChannels } from "../messages/listDoctorChannels.js";
import { getActiveConnection } from "../connections/operations.js";
import { sendError } from "../utils/send.js";
import { MESSAGE_TYPES as T } from "../protocol/messageTypes.js";

export function dispatchMessage(message, socket, options = {}) {
  if (!message || typeof message !== "object" || Array.isArray(message)) return sendError(socket, "message.shape.invalid", "Send a JSON object.");
  switch (message.type) {
    case T.DISPLAY_INIT:
    case T.DISPLAY_REGISTER: return registerDisplay(socket, message, options);
    case T.DISPLAY_CHANNEL_DETACH: return detachDisplay(socket, options);
    case T.DISPLAY_CHANNEL_SWITCH: return switchDisplay(message, socket, options);
    case T.DISPLAY_RETIRE: return retireDisplayConnection(socket, options);
    case T.DOCTOR_INIT: return registerDoctor(socket, options);
    case T.DOCTOR_CHANNEL_JOIN: return joinDoctorToChannel(message, socket, options);
    case T.DOCTOR_CHANNELS_LIST: return listDoctorChannels(socket, options);
    case T.CHANNEL_MESSAGE: return transmitChannelMessage(message, socket);
    default:
      if (!getActiveConnection(socket)) return sendError(socket, "connection.initialize.required", "Initialize this connection first.");
      return sendError(socket, "message.type.unknown", `Unknown message type: ${String(message.type || "")}`);
  }
}
