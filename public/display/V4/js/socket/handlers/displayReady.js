import { displayState } from "../../state/store.js";
import { saveDisplayUuid } from "../../storage/uuidStorage.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import {
  populateRegistrationModal,
  openRegistrationModal,
  setChannelStatusText
} from "../../dom/modalView.js";

export function handleDisplayReady(message) {
  displayState.oid = message.oid;
  displayState.huid = message.huid;
  displayState.channelId = message.channelId ?? null;
  displayState.joinedChannels.clear();
  if (displayState.channelId) displayState.joinedChannels.add(displayState.channelId);
  displayState.activeCall = null;

  saveDisplayUuid(message.oid);
  updateIdentityLabels();
  renderTokenView();

  if (message.channelId) {
    setChannelStatusText(`Channel ID: #${message.channelId} · saved on server`);
    populateRegistrationModal();
    if (!message.doctorHuid) openRegistrationModal();
    return;
  }

  setChannelStatusText("Waiting for Channel ID assignment…");
  openRegistrationModal();
}
