import { doctorState } from "../state/store.js";

export function renderDialerView() {
  const dialedNumber = document.getElementById("dialedNumber");
  const btnSend = document.getElementById("btnSend");

  if (dialedNumber) dialedNumber.textContent = doctorState.currentDigits || "—";
  if (btnSend) {
    btnSend.disabled = !(
      doctorState.currentDigits.length > 0 &&
      doctorState.socket?.connected &&
      Boolean(doctorState.channelId)
    );
  }
}

export function setFeedbackMessage(text) {
  const feedback = document.getElementById("feedback");
  if (feedback) feedback.textContent = text;
}
