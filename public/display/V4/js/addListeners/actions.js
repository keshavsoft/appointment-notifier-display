import { displayState } from "../state/store.js";
import { clearSavedDisplayUuid } from "../storage/uuidStorage.js";
import { connectDisplaySocket } from "../socket/connect.js";
import { emitSocketMessage } from "../socket/emit.js";
import { copyButtonText } from "../business/copyText.js";
import { unlockDisplayAudio } from "../business/audio.js";
import { openRegistrationModal, closeRegistrationModal, setChannelStatusText } from "../dom/modalView.js";
import { updateVoiceButton } from "../dom/voiceButton.js";

export const actions = {
  openRegistrationModal() {
    openRegistrationModal();
  },

  closeRegistrationModal() {
    closeRegistrationModal();
  },

  detachChannel() {
    emitSocketMessage({ type: "display.channel.detach" });
  },

  switchChannel() {
    const input = document.getElementById("switchChannelInput");
    const channelId = Number(input?.value?.trim());
    if (!Number.isSafeInteger(channelId) || channelId < 1) {
      setChannelStatusText("Enter a valid positive channel number.");
      input?.focus();
      return;
    }
    emitSocketMessage({ type: "display.channel.switch", channelId });
    if (input) input.value = "";
  },

  newDisplayIdentity() {
    // The active server protocol does not implement display.retire.
    // Close the current socket, clear this browser identity, and register fresh.
    clearSavedDisplayUuid();
    connectDisplaySocket();
  },

  copyDoctorUrl(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopyUrl");
    copyButtonText(button, displayState.doctorInviteUrl, "URL Copied ✓");
  },

  copyOid(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopyOid");
    copyButtonText(button, displayState.oid, "OID Copied ✓");
  },

  copySetupJson(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopySetup");
    const setup = JSON.stringify({ type: "doctor.display.select", displayId: displayState.oid }, null, 2);
    copyButtonText(button, setup, "JSON Copied ✓");
  },

  toggleVoice() {
    displayState.voiceEnabled = !displayState.voiceEnabled;
    updateVoiceButton(displayState.voiceEnabled);
    unlockDisplayAudio();
  }
};

export default actions;
