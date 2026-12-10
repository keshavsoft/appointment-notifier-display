import { doctorState } from "../state/store.js";
import { numberToTeluguWords } from "../business/teluguWords.js";

function formatElapsed(sentAt) {
  if (!sentAt) return "వేచి ఉంది…";
  const sec = Math.max(0, Math.floor((Date.now() - sentAt) / 1000));
  if (sec < 60) return `${sec}సె క్రితం`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}ని ${rem > 0 ? `${rem}సె ` : ""}క్రితం`;
}

export function renderActiveCard() {
  const activeNum = document.getElementById("activeNum");
  const activeWords = document.getElementById("activeWords");
  const activeElapsed = document.getElementById("activeElapsed");
  const btnRecall = document.getElementById("btnRecall");
  if (!activeNum || !activeWords || !activeElapsed || !btnRecall) return;

  const activeCall = doctorState.activeCall;
  if (!activeCall?.number) {
    activeNum.textContent = "--";
    activeWords.textContent = "కాల్ కోసం వేచి ఉంది";
    activeElapsed.textContent = "వేచి ఉంది…";
    btnRecall.disabled = true;
    return;
  }

  activeNum.textContent = activeCall.number;
  const n = Number(activeCall.number);
  activeWords.textContent = isFinite(n) && n >= 0 ? numberToTeluguWords(n) : "";
  activeElapsed.textContent = formatElapsed(activeCall.sentAt);
  btnRecall.disabled = !(doctorState.socket?.connected && Boolean(doctorState.channelId));
}

export function refreshActiveElapsed() {
  const activeElapsed = document.getElementById("activeElapsed");
  if (doctorState.activeCall?.sentAt && activeElapsed) {
    activeElapsed.textContent = formatElapsed(doctorState.activeCall.sentAt);
  }
}
