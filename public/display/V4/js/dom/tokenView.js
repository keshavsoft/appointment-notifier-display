import { displayState } from "../state/store.js";
import { numberToTeluguWords } from "../business/teluguWords.js";

export function renderTokenView() {
  const tokenNum = document.getElementById("tokenNum");
  const tokenSpell = document.getElementById("tokenSpell");
  const elapsedTime = document.getElementById("elapsedTime");
  const activeCall = displayState.activeCall;

  if (!tokenNum || !tokenSpell || !elapsedTime) return;

  if (!activeCall || !activeCall.number) {
    tokenNum.textContent = "--";
    tokenSpell.textContent = "కాల్ కోసం వేచి ఉంది…";
    elapsedTime.textContent = "తదుపరి కాల్ కోసం వేచి ఉంది";
    return;
  }

  tokenNum.textContent = String(activeCall.number);
  tokenSpell.textContent = numberToTeluguWords(activeCall.number);
  const sec = Math.max(0, Math.floor((Date.now() - (activeCall.sentAt || Date.now())) / 1000));
  elapsedTime.textContent = `${sec}సె క్రితం పిలవబడింది`;
}
