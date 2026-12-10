import { doctorState, resetDoctorSession } from "../state/store.js";
import { emitSocketMessage } from "./emit.js";
import { onSocketMessage } from "./onMessage.js";
import { setServerStatus, setPairedStatus } from "../dom/statusPills.js";
import { updateBadgeView } from "../dom/badgeView.js";
import { renderDialerView } from "../dom/dialerView.js";
import { renderActiveCard } from "../dom/activeCardView.js";
import { handleAvailableChannels } from "../business/channelPicker.js";

function closePreviousSocket() {
  const prev = doctorState.socket;
  if (!prev) return;
  prev.off("connect");
  prev.off("disconnect");
  prev.off("connect_error");
  prev.off("message");
  prev.disconnect();
}

export function connectDoctorSocket() {
  closePreviousSocket();
  resetDoctorSession();
  setServerStatus("కనెక్ట్ అవుతోంది…", null);
  setPairedStatus("ఛానల్ జత కాలేదు", null);
  updateBadgeView();
  renderDialerView();
  renderActiveCard();

  const socket = window.io({ autoConnect: false, path: "/socket.io/v8" });
  doctorState.socket = socket;

  socket.on("connect", () => {
    if (doctorState.socket !== socket) return;
    setServerStatus("సర్వర్ కనెక్ట్ అయింది", true);
    emitSocketMessage({ type: "doctor.init" });
  });

  socket.on("disconnect", () => {
    if (doctorState.socket !== socket) return;
    resetDoctorSession();
    setServerStatus("డిస్‌కనెక్ట్ అయింది", false);
    setPairedStatus("ఛానల్ జత కాలేదు", false);
    updateBadgeView();
    renderDialerView();
    renderActiveCard();
  });

  socket.on("connect_error", () => {
    if (doctorState.socket !== socket) return;
    setServerStatus("కనెక్షన్ సమస్య", false);
  });

  socket.on("message", (message) => {
    if (doctorState.socket !== socket) return;
    if (handleAvailableChannels(message)) return;
    onSocketMessage(message);
  });

  socket.connect();
  return socket;
}
