import { displayState } from "../state/store.js";
import { buildDoctorInviteUrl, renderQrCode } from "../business/registrationQr.js";
import { updateIdentityLabels } from "./identityLabels.js";

export function setModalButtonsEnabled(enabled) {
  const btnCopyUrl = document.getElementById("btnCopyUrl");
  const btnCopyOid = document.getElementById("btnCopyOid");
  const btnCopySetup = document.getElementById("btnCopySetup");
  const btnOpenDoctor = document.getElementById("btnOpenDoctor");

  if (btnCopyUrl) btnCopyUrl.disabled = !enabled;
  if (btnCopyOid) btnCopyOid.disabled = !enabled;
  if (btnCopySetup) btnCopySetup.disabled = !enabled;
  if (btnOpenDoctor) {
    if (enabled) btnOpenDoctor.removeAttribute("aria-disabled");
    else btnOpenDoctor.setAttribute("aria-disabled", "true");
  }
  setDetachButtonEnabled(enabled && displayState.joinedChannels.size > 0);
}

export function setDetachButtonEnabled(enabled) {
  const btnDetach = document.getElementById("btnDetachChannel");
  if (btnDetach) btnDetach.disabled = !enabled;
}

export function setChannelStatusText(text) {
  const el = document.getElementById("channelStatusText");
  if (el) el.textContent = text;
}

export function populateRegistrationModal() {
  if (!displayState.oid || !displayState.huid) return;
  const inviteUrl = buildDoctorInviteUrl(displayState.oid);
  displayState.doctorInviteUrl = inviteUrl;

  updateIdentityLabels();
  const oidEl = document.getElementById("registrationOidText");
  const fallbackEl = document.getElementById("qrFallback");
  const openBtn = document.getElementById("btnOpenDoctor");
  const qrEl = document.getElementById("qrCode");

  if (oidEl) oidEl.textContent = displayState.oid;
  if (fallbackEl) fallbackEl.textContent = inviteUrl;
  if (openBtn) openBtn.href = inviteUrl;

  renderQrCode(qrEl, inviteUrl);
  setModalButtonsEnabled(true);
}

export function openRegistrationModal() {
  if (!displayState.oid || !displayState.huid) return;
  populateRegistrationModal();
  document.getElementById("keyModal")?.classList.add("active");
}

export function closeRegistrationModal() {
  document.getElementById("keyModal")?.classList.remove("active");
}
