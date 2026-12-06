let enabled = true;
let finnish: SpeechSynthesisVoice | null | undefined;

export function setVoiceEnabled(value: boolean) {
  enabled = value;
  if (!value) stopSpeaking();
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (finnish !== undefined) return finnish;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  finnish = voices.find((v) => v.lang.toLowerCase().startsWith("fi")) ?? null;
  return finnish;
}

export function hasFinnishVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  return pickVoice() !== null;
}

/** Speaks with the browser's Finnish voice; returns false when none is available. */
export function speak(text: string): boolean {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const voice = pickVoice();
  if (!voice) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, ""));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.95;
  u.pitch = 1.15;
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
