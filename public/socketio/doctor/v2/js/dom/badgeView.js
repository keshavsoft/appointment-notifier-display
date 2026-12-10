import { doctorState } from "../state/store.js";

export function updateBadgeView() {
  const badgeKeyText = document.getElementById("badgeKeyText");
  if (!badgeKeyText) return;

  if (doctorState.channelId && doctorState.displayHuid) {
    badgeKeyText.textContent = `#${doctorState.displayHuid} · Ch #${doctorState.channelId}`;
    return;
  }

  badgeKeyText.textContent = "ఎంచుకోలేదు";
}
