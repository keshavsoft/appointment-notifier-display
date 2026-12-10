import { doctorState } from "../../state/store.js";
import { setPairedStatus } from "../../dom/statusPills.js";
import { updateBadgeView } from "../../dom/badgeView.js";
import { renderDialerView, setFeedbackMessage } from "../../dom/dialerView.js";
import { renderActiveCard } from "../../dom/activeCardView.js";
import { openPairingModal, setModalError } from "../../dom/modalView.js";

const PAIRING_ERROR_CODES = new Set(["display.not.available", "channel.join.required", "channel.not.found"]);

export function handleSystemError(message) {
  setFeedbackMessage(message.message);

  if (PAIRING_ERROR_CODES.has(message.code)) {
    doctorState.channelId = null;
    doctorState.displayHuid = null;
    setPairedStatus("ఛానల్ జత కాలేదు", false);
    updateBadgeView();
    renderDialerView();
    renderActiveCard();
    openPairingModal(message.message);
    return;
  }

  setModalError(message.message);
}
