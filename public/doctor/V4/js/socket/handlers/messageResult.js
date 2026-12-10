import { doctorState } from "../../state/store.js";
import { setFeedbackMessage } from "../../dom/dialerView.js";

export function handleMessageResult(message) {
  const sentLabel = doctorState.pendingSentNumber || doctorState.activeCall?.number || "";
  setFeedbackMessage(`టోకెన్ ${sentLabel} · ఛానల్ #${message.channelId} కు పంపబడింది`);
}
