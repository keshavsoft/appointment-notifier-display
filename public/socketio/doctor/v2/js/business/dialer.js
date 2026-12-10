import { doctorState } from "../state/store.js";

export function appendDigit(digit) {
  if (!/^\d$/.test(String(digit)) || doctorState.currentDigits.length >= 3) return false;
  doctorState.currentDigits += String(digit);
  return true;
}

export function clearDigits() {
  doctorState.currentDigits = "";
}

export function backspaceDigit() {
  doctorState.currentDigits = doctorState.currentDigits.slice(0, -1);
}

export function setQuickNextDigits() {
  const base = doctorState.activeCall?.number ? Number(doctorState.activeCall.number) : doctorState.lastSentNumber;
  const next = Math.min(999, (isFinite(base) ? base : 0) + 1);
  doctorState.currentDigits = String(next);
}
