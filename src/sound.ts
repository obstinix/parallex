/** Small wooden clicks for things that land. Off until someone turns them on. */
let on = false, audio: AudioContext | undefined;
try { on = localStorage.getItem('parallex.sound') === 'on'; } catch { /* stays off */ }
export const sounding = () => on;
export function setSound(next: boolean) { on = next; try { localStorage.setItem('parallex.sound', next ? 'on' : 'off'); } catch { /* not remembered */ } if (next) click(1.2); }
/** `pitch` around 1. A short filtered knock, made on the spot, so there is no file to load. */
export function click(pitch = 1) {
  if (!on) return;
  audio ??= new AudioContext(); if (audio.state === 'suspended') void audio.resume();
  const t = audio.currentTime, tone = audio.createOscillator(), gain = audio.createGain(), body = audio.createBiquadFilter();
  tone.type = 'triangle'; tone.frequency.setValueAtTime(420 * pitch, t); tone.frequency.exponentialRampToValueAtTime(120 * pitch, t + .05); body.type = 'lowpass'; body.frequency.value = 1500 * pitch;
  gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(.16, t + .003); gain.gain.exponentialRampToValueAtTime(.0001, t + .09);
  tone.connect(body).connect(gain).connect(audio.destination); tone.start(t); tone.stop(t + .1);
}
