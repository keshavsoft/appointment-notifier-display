import { initializeDisplay } from "../messages/initialize.js";
import { detachDisplayChannel, switchDisplayChannel, retireDisplay } from "../messages/displayManage.js";

export const registerDisplay = (socket, message, options) => initializeDisplay(socket, message, options);
export const detachDisplay = (socket, options) => detachDisplayChannel(socket, options);
export const switchDisplay = (message, socket, options) => switchDisplayChannel(message, socket, options);
export const retireDisplayConnection = (socket, options) => retireDisplay(socket, options);
