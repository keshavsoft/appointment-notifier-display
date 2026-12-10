export function updateVoiceButton(isEnabled) {
  const button = document.getElementById("voiceToggle");
  if (button) button.textContent = isEnabled ? "🔊 వాయిస్ ఆన్" : "🔇 వాయిస్ ఆఫ్";
}
