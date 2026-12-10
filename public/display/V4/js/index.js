import initAddListeners from "./addListeners/index.js";
import { connectDisplaySocket } from "./socket/connect.js";
import { renderTokenView } from "./dom/tokenView.js";

async function start() {
  setInterval(renderTokenView, 1000);
  renderTokenView();

  // Start the socket independently of optional UI-binding setup.
  connectDisplaySocket();

  try {
    await initAddListeners(document.body);
  } catch (error) {
    console.error("[V13 Display] Event bindings could not be initialized:", error);
  }
}

start();
