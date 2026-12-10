import { doctorState } from "../state/store.js";
import { parseJoinInput } from "./parseJoinInput.js";
import { emitSocketMessage } from "../socket/emit.js";
import { setPairedStatus } from "../dom/statusPills.js";
import { updateBadgeView } from "../dom/badgeView.js";
import { renderDialerView, setFeedbackMessage } from "../dom/dialerView.js";
import { renderActiveCard } from "../dom/activeCardView.js";
import { setModalError } from "../dom/modalView.js";

export function joinChannelWithOid(rawInput) {
  const target = parseJoinInput(rawInput);
  if (!target) {
    setModalError("సరైన Display UUID / URL లేదా Channel ID ఇవ్వండి.");
    return false;
  }
  if (!doctorState.socket?.connected || !doctorState.doctorReady) {
    setModalError("సర్వర్ కనెక్షన్ కోసం వేచి ఉండండి…");
    return false;
  }
  if (!target.oid) {
    setModalError("Enter the Display UUID or scan the Display QR code. Numeric channel IDs are not used in this server version.");
    return false;
  }
  doctorState.targetOid = target.oid || "";
  doctorState.targetChannelId = null;
  doctorState.channelId = null;
  doctorState.displayHuid = null;
  setModalError("");
  updateBadgeView();
  setPairedStatus("ఛానల్ కలుస్తోంది…", null);
  setFeedbackMessage(target.channelId ? `Channel #${target.channelId} తో కనెక్ట్ అవుతోంది…` : "డిస్‌ప్లే ఛానల్‌తో జత చేస్తోంది…");
  renderDialerView();
  renderActiveCard();
  return emitSocketMessage({ type: "doctor.channel.join", ...(target.channelId ? { channelId: target.channelId } : { oid: target.oid }) });
}
