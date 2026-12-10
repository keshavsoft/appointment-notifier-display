import { doctorState } from "../../state/store.js";
import { saveTargetOid } from "../../storage/oidStorage.js";
import { closePairingModal, setModalError } from "../../dom/modalView.js";
import { updateBadgeView } from "../../dom/badgeView.js";
import { setPairedStatus } from "../../dom/statusPills.js";
import { renderDialerView, setFeedbackMessage } from "../../dom/dialerView.js";
import { renderActiveCard } from "../../dom/activeCardView.js";

export function handleChannelReady(message) {
  doctorState.channelId = message.channelId;
  doctorState.displayHuid = message.displayHuid;
  doctorState.targetOid = message.displayOid || doctorState.targetOid;
  doctorState.targetChannelId = null;
  saveTargetOid(doctorState.targetOid);

  closePairingModal();
  setModalError("");
  updateBadgeView();
  setPairedStatus(`ఛానల్ #${message.channelId} · Display #${message.displayHuid}`, true);
  setFeedbackMessage(`Display #${message.displayHuid} · ఛానల్ #${message.channelId} జత చేయబడింది`);
  renderDialerView();
  renderActiveCard();
}
