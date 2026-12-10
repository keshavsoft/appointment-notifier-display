import initAddListeners from "./addListeners/index.js";
import { connectDoctorSocket } from "./socket/connect.js";
import { updateBadgeView } from "./dom/badgeView.js";
import { renderDialerView } from "./dom/dialerView.js";
import { renderActiveCard, refreshActiveElapsed } from "./dom/activeCardView.js";

async function start() {
  updateBadgeView();
  renderDialerView();
  renderActiveCard();
  setInterval(refreshActiveElapsed, 1000);

  // Start the socket independently of optional UI-binding setup.
  connectDoctorSocket();

  try {
    await initAddListeners(document.body);
  } catch (error) {
    console.error("[V13 Doctor] Event bindings could not be initialized:", error);
  }
}

start();
