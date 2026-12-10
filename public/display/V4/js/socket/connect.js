import { displayState, resetDisplaySession } from "../state/store.js";
import { getSavedDisplayUuid } from "../storage/uuidStorage.js";
import { emitSocketMessage } from "./emit.js";
import { onSocketMessage } from "./onMessage.js";
import { updateConnectionStatus } from "../dom/connectionStatus.js";
import { updateIdentityLabels } from "../dom/identityLabels.js";
import { setChannelStatusText, setModalButtonsEnabled } from "../dom/modalView.js";

function closePreviousSocket() {
  const prev = displayState.socket;
  if (!prev) return;
  prev.off("connect");
  prev.off("disconnect");
  prev.off("connect_error");
  prev.off("message");
  prev.disconnect();
}

export function connectDisplaySocket() {
  closePreviousSocket();
  updateConnectionStatus("కనెక్ట్ అవుతోంది…", false);

  const socket = window.io({ autoConnect: false, path: "/socket.io/v2" });
  displayState.socket = socket;

  socket.on("connect", () => {
    if (displayState.socket !== socket) return;
    updateConnectionStatus("సర్వర్‌కు కనెక్ట్ అయింది", true);
    const savedUuid = getSavedDisplayUuid();
    emitSocketMessage({
      type: "display.register",
      ...(savedUuid ? { displayId: savedUuid } : {})
    });
  });

  socket.on("disconnect", () => {
    if (displayState.socket !== socket) return;
    resetDisplaySession();
    setModalButtonsEnabled(false);
    updateConnectionStatus("డిస్‌కనెక్ట్ అయింది", false);
    updateIdentityLabels();
    setChannelStatusText("No channel joined yet");
  });

  socket.on("connect_error", () => {
    if (displayState.socket !== socket) return;
    updateConnectionStatus("కనెక్షన్ సమస్య", false);
  });

  socket.on("message", (message) => {
    if (displayState.socket !== socket) return;
    onSocketMessage(message);
  });

  socket.connect();
  return socket;
}
