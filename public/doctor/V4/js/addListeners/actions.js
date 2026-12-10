import { appendDigit, clearDigits, backspaceDigit, setQuickNextDigits } from "../business/dialer.js";
import { joinChannelWithOid } from "../business/joinChannel.js";
import { sendDialedToken, recallActiveToken } from "../business/sendToken.js";
import { renderDialerView } from "../dom/dialerView.js";
import { openPairingModal, closePairingModal } from "../dom/modalView.js";

export const actions = {
  pressDigit(event, matchElement) {
    const button = matchElement || event.target.closest("[data-digit]");
    const digit = button?.getAttribute("data-digit");
    if (appendDigit(digit)) renderDialerView();
  },

  clearDigits() {
    clearDigits();
    renderDialerView();
  },

  backspaceDigit() {
    backspaceDigit();
    renderDialerView();
  },

  quickNextToken() {
    setQuickNextDigits();
    renderDialerView();
  },

  sendDialedToken() {
    sendDialedToken();
  },

  recallActiveToken() {
    recallActiveToken();
  },

  openPairingModal() {
    openPairingModal();
  },

  joinSelectedChannel() {
    const input = document.getElementById("displayIdInput");
    joinChannelWithOid(input?.value || "");
  },

  closePairingModal() {
    closePairingModal();
  },

  handleModalInputKey(event) {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    const input = document.getElementById("displayIdInput");
    joinChannelWithOid(input?.value || "");
  },

  handleGlobalKey(event) {
    if (document.getElementById("keyModal")?.classList.contains("active")) return;

    if (/^\d$/.test(event.key)) {
      if (appendDigit(event.key)) renderDialerView();
    } else if (event.key === "Backspace") {
      backspaceDigit();
      renderDialerView();
    } else if (event.key === "Escape") {
      clearDigits();
      renderDialerView();
    } else if (event.key === "Enter" && event.target.tagName !== "BUTTON") {
      sendDialedToken();
    }
  }
};

export default actions;
