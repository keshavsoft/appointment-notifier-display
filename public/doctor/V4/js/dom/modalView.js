import { doctorState } from "../state/store.js";

export function openPairingModal(errorText = "") {
  const modal = document.getElementById("keyModal");
  const input = document.getElementById("displayIdInput");
  const errorEl = document.getElementById("modalError");

  if (input) input.value = doctorState.targetOid;
  if (errorEl) errorEl.textContent = errorText;
  modal?.classList.add("active");
  input?.focus();
}

export function closePairingModal() {
  document.getElementById("keyModal")?.classList.remove("active");
}

export function setModalError(text) {
  const errorEl = document.getElementById("modalError");
  if (errorEl) errorEl.textContent = text;
}
