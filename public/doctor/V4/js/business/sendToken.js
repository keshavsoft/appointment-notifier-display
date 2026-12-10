import { doctorState } from "../state/store.js";
import { emitSocketMessage } from "../socket/emit.js";
import { renderDialerView, setFeedbackMessage } from "../dom/dialerView.js";
import { renderActiveCard } from "../dom/activeCardView.js";

export function sendTokenNumber(number) {
  const cleanNumber = String(number || "").trim();
  if (!cleanNumber || !doctorState.channelId || !doctorState.socket?.connected) return false;

  const sentAt = Date.now();
  doctorState.pendingSentNumber = cleanNumber;
  doctorState.lastSentNumber = Number(cleanNumber) || doctorState.lastSentNumber;
  doctorState.activeCall = { number: cleanNumber, sentAt };

  emitSocketMessage({
    type: "channel.message",
    channelId: doctorState.channelId,
    data: { type: "token.call", number: cleanNumber, sentAt }
  });

  setFeedbackMessage(`టోకెన్ ${cleanNumber} పంపబడుతోంది…`);
  renderDialerView();
  renderActiveCard();
  return true;
}

export function sendDialedToken() {
  if (!doctorState.currentDigits || !doctorState.channelId || !doctorState.socket?.connected) return false;
  const num = doctorState.currentDigits;
  doctorState.currentDigits = "";
  return sendTokenNumber(num);
}

export function recallActiveToken() {
  if (!doctorState.activeCall?.number) return false;
  return sendTokenNumber(doctorState.activeCall.number);
}
