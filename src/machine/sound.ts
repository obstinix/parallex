export type Sound = ReturnType<typeof createSound>;

const TABS = [392, 466.2, 523.3, 622.3];
const STARS = [523.3, 587.3, 698.5, 784, 1046.5];

export function createSound() {
  let context: AudioContext | null = null;
  let out: GainNode | null = null;
  let on = false;
  let loud = 0.6;
  const last = new Map<string, number>();

  function wake() {
    if (!context) {
      context = new AudioContext();
      const soft = context.createDynamicsCompressor();
      out = context.createGain();
      out.connect(soft).connect(context.destination);
    }
    void context.resume();
    level();
  }

  function level() {
    if (context && out) out.gain.setTargetAtTime(on ? 0.08 + loud * 0.34 : 0, context.currentTime, 0.04);
  }

  function tone(key: string, pitch: number, power: number, long: number, shape: OscillatorType = 'sine', partials: readonly [number, number][] = [[1, 1]], gap = 0.05) {
    if (!on || !context || !out) return;
    const now = context.currentTime;
    if (now - (last.get(key) ?? -1) < gap) return;
    last.set(key, now);
    for (const [times, share] of partials) {
      const voice = context.createOscillator();
      const gain = context.createGain();
      voice.type = shape;
      voice.frequency.value = pitch * times;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, power * share), now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + long / Math.sqrt(times));
      voice.connect(gain).connect(out);
      voice.start(now);
      voice.stop(now + long + 0.05);
    }
  }

  const wood = (pitch: number, power: number) => tone('wood', pitch, power, 0.09, 'triangle', [[1, 1], [2.7, 0.3]]);

  return {
    get on() {
      return on;
    },
    turn(next: boolean) {
      on = next;
      if (on) wake();
      else level();
    },
    loudness(value: number) {
      loud = value;
      level();
    },
    glass: (power: number) => tone('glass', 2100 + power * 260, Math.min(0.22, 0.05 + power * 0.03), 0.07, 'sine', [[1, 1], [1.52, 0.5], [2.31, 0.3]], 0.03),
    tab: (index: number) => tone(`tab${index}`, TABS[index] ?? TABS[0]!, 0.5, 0.5, 'triangle', [[1, 1], [2, 0.2], [4, 0.06]]),
    star: (index: number) => tone(`star${index}`, STARS[index] ?? STARS[0]!, 0.36, 0.42, 'sine', [[1, 1], [3, 0.16]], 0.12),
    bell: () => tone('bell', 830.6, 0.4, 1.7, 'sine', [[1, 1], [2.01, 0.5], [2.74, 0.34], [5.4, 0.14]], 0.2),
    knock: (power: number) => wood(150 + power * 30, Math.min(0.4, power * 0.09)),
    dial: (power: number) => wood(240, Math.min(0.4, power * 0.08)),
    send() {
      tone('send', 196, 0.5, 0.2, 'triangle', [[1, 1], [1.5, 0.5]]);
    },
    land: () => tone('land', 98, 0.7, 0.24, 'sine', [[1, 1], [1.6, 0.3]]),
    tick: () => tone('tick', 1320, 0.16, 0.05, 'triangle'),
    stop: () => void context?.close(),
  };
}
