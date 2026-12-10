function setPill(pillId, text, state) {
  const pill = document.getElementById(pillId);
  if (!pill) return;
  pill.classList.remove("connected", "offline");
  if (state === true) pill.classList.add("connected");
  if (state === false) pill.classList.add("offline");
  const textNode = pill.lastChild;
  if (textNode) textNode.textContent = text;
}

export function setServerStatus(text, state) {
  setPill("serverStatus", text, state);
}

export function setPairedStatus(text, state) {
  setPill("pairedStatus", text, state);
}
