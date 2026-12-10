export function updateConnectionStatus(text, online) {
  const pill = document.getElementById("connStatusPill");
  const label = document.getElementById("connStatusText");
  if (label) label.textContent = text;
  if (pill) pill.classList.toggle("online", Boolean(online));
}
