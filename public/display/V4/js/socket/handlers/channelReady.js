import { displayState } from "../../state/store.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import {
  closeRegistrationModal,
  setChannelStatusText,
  setDetachButtonEnabled
} from "../../dom/modalView.js";

export function handleChannelReady(message) {
  displayState.joinedChannels.clear();
  displayState.joinedChannels.add(message.channelId);
  updateIdentityLabels();

  const statusText = message.restored
    ? `Channel #${message.channelId} restored automatically`
    : message.doctorHuid
      ? `Channel #${message.channelId} · Doctor #${message.doctorHuid} paired`
      : `Switched to Channel #${message.channelId}`;
  setChannelStatusText(statusText);
  setDetachButtonEnabled(true);
  closeRegistrationModal();
}
