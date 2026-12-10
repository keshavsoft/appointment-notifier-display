const DISPLAY_UUID_KEY = "carecall.display.uuid";

export function getSavedDisplayUuid() {
  const params = new URLSearchParams(location.search);
  if (params.get("fresh") === "1") {
    localStorage.removeItem(DISPLAY_UUID_KEY);
    return "";
  }
  return String(localStorage.getItem(DISPLAY_UUID_KEY) || "").trim();
}

export function saveDisplayUuid(uuid) {
  const clean = String(uuid || "").trim();
  if (clean) localStorage.setItem(DISPLAY_UUID_KEY, clean);
}

export function clearSavedDisplayUuid() {
  localStorage.removeItem(DISPLAY_UUID_KEY);
}
