import { displayState } from "../state/store.js";

const backupAudio = document.getElementById("backupAudio");

// Mirrors the original public/tv/index.html audio initialization flow.
// AudioContext is created when an announcement is played; no pointer event is required.
function getAudioContext() {
  if (!displayState.audioCtx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    displayState.audioCtx = Audio ? new Audio() : null;
  }

  if (displayState.audioCtx?.state === "suspended") {
    try {
      const resumeResult = displayState.audioCtx.resume();
      resumeResult?.catch?.(() => {});
    } catch (error) {
      // The HTMLAudioElement fallback remains available when Web Audio cannot resume.
    }
  }

  return displayState.audioCtx;
}

function getAudioUrl(file) {
  return `/audio/te/${file}`;
}

function playSequence(urls) {
  if (!urls?.length || !displayState.voiceEnabled) return;

  const ctx = getAudioContext();
  let index = 0;

  function playNext() {
    if (index >= urls.length) return;

    const url = urls[index++];

    if (ctx && ctx.state !== "closed") {
      if (displayState.audioCache[url]) {
        const source = ctx.createBufferSource();
        source.buffer = displayState.audioCache[url];
        source.connect(ctx.destination);
        source.onended = playNext;
        source.start(0);
        return;
      }

      fetch(url)
        .then((response) => response.arrayBuffer())
        .then((buffer) => ctx.decodeAudioData(buffer))
        .then((decoded) => {
          displayState.audioCache[url] = decoded;
          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.connect(ctx.destination);
          source.onended = playNext;
          source.start(0);
        })
        .catch(playNext);
      return;
    }

    if (!backupAudio) return;

    backupAudio.src = url;
    backupAudio.onended = playNext;
    backupAudio.onerror = playNext;
    backupAudio.play().catch(playNext);
  }

  playNext();
}

export function unlockDisplayAudio() {
  getAudioContext();
}

export function playTokenAudio(numStr) {
  const number = Number(numStr);
  if (!Number.isFinite(number) || number < 1 || number > 99) return;

  const file = number <= 10
    ? `${number < 10 ? "0" : ""}${number}.wav`
    : `${number}.mp3`;

  playSequence([getAudioUrl(file)]);
}
