import { handleDisplayReady } from "./handlers/displayReady.js";
import { handleChannelReady } from "./handlers/channelReady.js";
import { handleChannelMessage } from "./handlers/channelMessage.js";
import { handleChannelDetached } from "./handlers/channelDetached.js";
import { handleDisplayRetired } from "./handlers/displayRetired.js";

const messageHandlers = {
  "display.ready": handleDisplayReady,
  "display.channel.ready": handleChannelReady,
  "display.channel.detached": handleChannelDetached,
  "display.retired": handleDisplayRetired,
  "channel.message": handleChannelMessage
};

export function onSocketMessage(message) {
  if (!message || typeof message !== "object") return;

  // V2 transport adapter: preserve the original V13 display handlers and UI.
  if (message.type === "display.ready" && message.displayId) {
    handleDisplayReady({
      ...message,
      oid: message.displayId,
      huid: message.label || message.displayId.slice(0, 8),
      channelId: null,
      doctorHuid: null
    });
    return;
  }

  if (message.type === "display.token") {
    handleChannelMessage({
      type: "channel.message",
      sentAt: message.sentAt,
      data: { number: message.number, sentAt: message.sentAt }
    });
    return;
  }

  const handler = messageHandlers[message.type];
  if (handler) handler(message);
}
