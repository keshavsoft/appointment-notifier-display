import { displayState } from "../../state/store.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { playTokenAudio } from "../../business/audio.js";

export function handleChannelMessage(message) {
  const rawNumber = message.data?.number ?? message.data?.token;
  if (rawNumber === undefined || rawNumber === null || String(rawNumber).trim() === "") return;

  const sentAt = Number(message.data?.sentAt) || Date.parse(message.sentAt) || Date.now();
  displayState.activeCall = { number: String(rawNumber).trim(), sentAt };
  renderTokenView();

  if (displayState.voiceEnabled) {
    playTokenAudio(displayState.activeCall.number);
  }
}
