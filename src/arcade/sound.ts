/**
 * Chiptune sound effects synthesized with WebAudio — no audio files to load.
 * Each effect is a short sequence of square/triangle-wave notes. The context
 * is created lazily on the first user gesture (browsers block audio before).
 */

type Note = [freq: number, ms: number];

let ctx: AudioContext | null = null;
let muted = false;

if (typeof window !== "undefined") {
  muted = window.localStorage.getItem("arcade-muted") === "1";
}

export const isMuted = () => muted;

export function setMuted(m: boolean) {
  muted = m;
  window.localStorage.setItem("arcade-muted", m ? "1" : "0");
}

function play(notes: Note[], type: OscillatorType = "square", volume = 0.05) {
  if (muted || typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  let t = ctx.currentTime;
  for (const [freq, ms] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + ms / 1000);
    t += ms / 1000;
  }
}

export const sfx = {
  coin: () => play([[988, 70], [1319, 260]]),
  blip: () => play([[660, 40]], "square", 0.035),
  page: () => play([[523, 40], [784, 50]], "square", 0.035),
  start: () => play([[523, 80], [659, 80], [784, 80], [1047, 200]]),
  back: () => play([[392, 60], [262, 120]], "triangle", 0.08),
  load: () => play([[196, 60], [0.01, 30], [196, 60], [392, 160]], "square", 0.04),
  cheat: () => play([[784, 70], [988, 70], [1175, 70], [1568, 70], [1175, 70], [1568, 300]]),
};
