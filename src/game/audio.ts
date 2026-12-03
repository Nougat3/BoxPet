type Sfx = "tap" | "select" | "success" | "upgrade" | "collect" | "error" | "place" | "pop";

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.12) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.02);
}

export function playSfx(sfx: Sfx) {
  if (muted || !ctx) return;
  switch (sfx) {
    case "tap":
      tone(660, 0, 0.08, "sine", 0.06);
      break;
    case "select":
      tone(520, 0, 0.09, "triangle");
      tone(780, 0.06, 0.12, "triangle");
      break;
    case "pop":
      tone(880, 0, 0.07, "sine", 0.08);
      tone(1320, 0.05, 0.08, "sine", 0.06);
      break;
    case "place":
      tone(392, 0, 0.1, "square", 0.05);
      tone(523, 0.07, 0.14, "triangle");
      break;
    case "success":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle"));
      break;
    case "upgrade":
      [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.25, "triangle"));
      break;
    case "collect":
      [988, 1175, 1568].forEach((f, i) => tone(f, i * 0.05, 0.15, "sine", 0.09));
      break;
    case "error":
      tone(220, 0, 0.12, "sawtooth", 0.04);
      tone(196, 0.1, 0.16, "sawtooth", 0.04);
      break;
    default: {
      const _exhaustive: never = sfx;
      return _exhaustive;
    }
  }
}
