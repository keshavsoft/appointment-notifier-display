import { doctorState } from "../state/store.js";
import { emitSocketMessage } from "../socket/emit.js";
import { joinChannelWithOid } from "./joinChannel.js";
import { setModalError } from "../dom/modalView.js";

function setPickerStatus(text) {
  const element = document.getElementById("channelPickerStatus");
  if (element) element.textContent = text;
}

function renderChannels(channels = []) {
  const list = document.getElementById("channelList");
  if (!list) return;

  list.replaceChildren();
  if (!channels.length) {
    const empty = document.createElement("div");
    empty.className = "channel-empty";
    empty.textContent = "ప్రస్తుతం అందుబాటులో ఉన్న ఛానెల్స్ లేవు.";
    list.append(empty);
    setPickerStatus("0 channels available");
    return;
  }

  channels.forEach((channel) => {
    const channelId = Number(channel.channelId);
    if (!Number.isInteger(channelId) || channelId < 1) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "channel-option";
    button.setAttribute("role", "listitem");

    const current = Number(doctorState.channelId) === channelId;
    if (current) button.classList.add("current");

    const number = document.createElement("strong");
    number.textContent = `#${channelId}`;

    const detail = document.createElement("small");
    detail.textContent = current ? "ప్రస్తుత ఛానెల్" : (channel.displayHuid ? `Display #${channel.displayHuid}` : "Available");

    button.append(number, detail);
    button.addEventListener("click", () => {
      setModalError("");
      setPickerStatus(`Channel #${channelId} కు కనెక్ట్ అవుతోంది…`);
      if (joinChannelWithOid(String(channelId))) {
        document.getElementById("keyModal")?.classList.remove("active");
      }
    });
    list.append(button);
  });

  setPickerStatus(`${channels.length} channels available`);
}

export function requestAvailableChannels() {
  const list = document.getElementById("channelList");
  if (list) list.innerHTML = '<div class="channel-empty">ఛానెల్స్ లోడ్ అవుతున్నాయి…</div>';
  setPickerStatus("Loading channels…");
  setModalError("");

  if (!doctorState.socket?.connected || !doctorState.doctorReady) {
    setPickerStatus("సర్వర్ కనెక్షన్ కోసం వేచి ఉండండి…");
    setModalError("సర్వర్ కనెక్ట్ అయిన తర్వాత మళ్లీ ప్రయత్నించండి.");
    return false;
  }

  return emitSocketMessage({ type: "doctor.channels.list" });
}

export function handleAvailableChannels(message) {
  if (message?.type !== "doctor.channels.list.result") return false;
  if (message.error) {
    setPickerStatus("Channels could not be loaded");
    setModalError(message.message || "ఛానెల్స్ పొందలేకపోయాము.");
    return true;
  }
  renderChannels(Array.isArray(message.channels) ? message.channels : []);
  return true;
}
