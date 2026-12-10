import { displayState } from "../../state/store.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { setChannelStatusText, setDetachButtonEnabled } from "../../dom/modalView.js";

export function handleChannelDetached(message = {}) {
  displayState.channelId = message.channelId ?? displayState.channelId;
  displayState.joinedChannels.clear();
  if (displayState.channelId) displayState.joinedChannels.add(displayState.channelId);
  displayState.activeCall = null;
  updateIdentityLabels();
  renderTokenView();
  setDetachButtonEnabled(false);
  setChannelStatusText(`Doctor detached · Channel ID #${displayState.channelId} remains assigned`);
}
