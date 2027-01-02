export type Sound = ReturnType<typeof createSound>;

export function createSound() {
  let context: AudioContext | null = null;
  let out: GainNode | null = null;
  let on = false;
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
    if (context && out) out.gain.setTargetAtTime(on ? 0.28 : 0, context.currentTime, 0.04);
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
    glass: (power: number) => tone('glass', 2100 + power * 260, Math.min(0.22, 0.05 + power * 0.03), 0.07, 'sine', [[1, 1], [1.52, 0.5], [2.31, 0.3]], 0.03),
    knock: (power: number) => wood(150 + power * 30, Math.min(0.4, power * 0.09)),
    land: () => tone('land', 98, 0.7, 0.24, 'sine', [[1, 1], [1.6, 0.3]]),
    tick: () => tone('tick', 1320, 0.16, 0.05, 'triangle'),
    stop: () => void context?.close(),
  };
}
