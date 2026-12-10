/**
 * Small local event-binding helper for V13.
 * Uses standard DOM event delegation so the pages do not depend on a remote
 * binding library or on browser JSON-module import attributes.
 */
export function bindEvents(container, bindings, actions) {
  if (!container || typeof container.addEventListener !== "function") {
    throw new TypeError("A valid event container is required.");
  }
  if (!Array.isArray(bindings)) {
    throw new TypeError("Event bindings must be an array.");
  }

  const cleanups = [];

  for (const binding of bindings) {
    const { event, selector, action } = binding || {};
    if (!event || !selector || !action) continue;

    const handler = (eventObject) => {
      const target = eventObject.target;
      const element = target instanceof Element ? target.closest(selector) : null;
      if (!element || !container.contains(element)) return;

      const callback = actions[action];
      if (typeof callback !== "function") {
        console.error(`[V13] Unknown action: ${action}`);
        return;
      }

      callback(eventObject, element);
    };

    container.addEventListener(event, handler);
    cleanups.push(() => container.removeEventListener(event, handler));
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}

export default bindEvents;
