import actions from "./actions.js";
import { bindEvents } from "../../shared/bindEvents.js";

export async function initAddListeners(container = document.body) {
  const bindingsUrl = new URL("./bindings.json", import.meta.url);
  const response = await fetch(bindingsUrl, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Unable to load Doctor event bindings (${response.status}).`);
  }

  const bindings = await response.json();
  return bindEvents(container, bindings, actions);
}

export default initAddListeners;
