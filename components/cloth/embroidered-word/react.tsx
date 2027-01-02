'use client';

import { useEffect, useRef } from 'react';

export function EmbroideredWord({
  text,
  onSewn,
  pace = 420,
  thread = 2.7,
  shine = 62,
  relief = 3.4,
}: EmbroideredWordProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ pace, thread, shine, relief });
  const sewing = useRef<ReturnType<typeof createSewing>>(null);
  const told = useRef(onSewn);

  useEffect(() => {
    live.current = { pace, thread, shine, relief };
    told.current = onSewn;
    sewing.current?.wake();
  }, [pace, thread, shine, relief, onSewn]);

  useEffect(() => {
    const made = createSewing(root.current!, text, () => live.current, () => told.current?.());
    sewing.current = made;
    return () => made.stop();
  }, []);

  useEffect(() => sewing.current?.set(text), [text]);

  return (
    <div ref={root} className="sewing">
      <style href="embroidered-word" precedence="component">{css}</style>
      <canvas role="img" aria-label={text} />
    </div>
  );
}

export type EmbroideredWordProps = {
  text: string;
  onSewn?: () => void;
  pace?: number;
  thread?: number;
  shine?: number;
  relief?: number;
};

type Settings = { pace: number; thread: number; shine: number; relief: number };
type Point = [x: number, y: number];
type Line = { x: number; y: number; dx: number; dy: number; under: boolean };
type Place = { sign: string; toX: number; toY: number };
type Letter = Place & { x: number; y: number; sewn: number; lines: Line[] };

function createSewing(root: HTMLElement, first: string, read: () => Settings, tell: () => void) {
  const canvas = root.querySelector('canvas')!;
  const brush = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const quit = new AbortController();
  const listen = { signal: quit.signal };
  const ruler = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const em = 150;
  const tones = 12;
  const plans = new Map<string, Line[]>();
  let text = first;
  let letters: Letter[] = [];
  let places: Place[] = [];
  let [width, height] = [0, 0];
  let [scale, toScale] = [0, 0];
  let [lightX, lightY, toLightX, toLightY] = [0, 0, 0, 0];
  let needle: Point = [0, 0];
  let colours: string[] = [];
  let dark = '';
  let font = '';
  let thick = 0;
  let time = 0;
  let frame = 0;
  let last = 0;
  let finished = false;

  const chance = (seed: number) => {
    const wild = Math.sin(seed * 63.17 + 5.3) * 43758.5453;
    return wild - Math.floor(wild);
  };

  function thin(on: Uint8Array, ring: number[]) {
    let points = [...on.keys()].filter((p) => on[p]);
    const size = ring.length;
    const [north, , east, , south, , west] = ring as [number, number, number, number, number, number, number];
    for (let changed = true; changed; ) {
      changed = false;
      for (const turn of [0, 1]) {
        const gone = points.filter((p) => {
          let [sum, flips] = [0, 0];
          for (let k = 0; k < size; k++) {
            const here = on[p + ring[k]!]!;
            sum += here;
            if (!here && on[p + ring[(k + 1) % size]!]) flips++;
          }
          if (sum < 2 || sum > size - 2 || flips !== 1) return false;
          const [n, e, s, w] = [on[p + north], on[p + east], on[p + south], on[p + west]];
          return turn ? !(n && e && w) && !(n && s && w) : !(n && e && s) && !(e && s && w);
        });
        for (const p of gone) on[p] = 0;
        changed ||= gone.length > 0;
        points = points.filter((p) => on[p]);
      }
    }
    return points;
  }

  function walk(left: Set<number>, start: number, ring: number[], wide: number) {
    const path = [start];
    left.delete(start);
    for (;;) {
      const at = path[path.length - 1]!;
      const from = path[Math.max(0, path.length - 8)]!;
      const [ax, ay] = [at % wide, Math.floor(at / wide)];
      const [dx, dy] = [ax - (from % wide), ay - Math.floor(from / wide)];
      let best = -1;
      let score = -Infinity;
      for (const step of ring) {
        const next = at + step;
        if (!left.has(next)) continue;
        const [nx, ny] = [(next % wide) - ax, Math.floor(next / wide) - ay];
        const fit = (nx * dx + ny * dy) / Math.hypot(nx, ny);
        if (fit > score) [best, score] = [next, fit];
      }
      if (best < 0) return path;
      left.delete(best);
      path.push(best);
    }
  }

  function smooth(path: Point[], reach: number, closed: boolean) {
    const many = path.length;
    return path.map((_, n): Point => {
      let [x, y, count] = [0, 0, 0];
      const room = closed ? reach : Math.min(reach, n, many - 1 - n);
      for (let k = -room; k <= room; k++) {
        const [px, py] = path[(n + k + many) % many]!;
        x += px;
        y += py;
        count++;
      }
      return [x / count, y / count];
    });
  }

  function plan(sign: string): Line[] {
    const known = plans.get(sign);
    if (known) return known;
    const { thread } = read();
    const pad = 46;
    ruler.font = font;
    const wide = Math.ceil(ruler.measureText(sign).width) + pad * 2;
    const tall = Math.ceil(em * 1.6);
    const base = Math.round(em * 1.1);
    ruler.canvas.width = wide;
    ruler.canvas.height = tall;
    ruler.font = font;
    ruler.fillText(sign, pad, base);
    const { data } = ruler.getImageData(0, 0, wide, tall);
    const solid = new Uint8Array(wide * tall);
    for (let p = 0, a = 3; p < solid.length; p++, a += 4) solid[p] = data[a]! > 120 ? 1 : 0;
    const inside = (x: number, y: number) => solid[Math.round(y) * wide + Math.round(x)] === 1;
    const lines: Line[] = [];
    const sew = (ax: number, ay: number, bx: number, by: number, under: boolean) =>
      lines.push({ x: ax - pad, y: ay - base, dx: bx - ax, dy: by - ay, under });

    for (let y = 2, row = 0; y < tall - 2; y += thread * 1.5, row++) {
      let from = -1;
      for (let x = 0; x < wide; x++) {
        const on = inside(x, y);
        if (on && from < 0) from = x;
        if (on || from < 0) continue;
        if (x - from > 2) sew(row % 2 ? x - 1.5 : from + 0.5, y, row % 2 ? from + 0.5 : x - 1.5, y, true);
        from = -1;
      }
    }

    const ring = [-wide, 1 - wide, 1, wide + 1, wide, wide - 1, -1, -wide - 1];
    const bones = thin(solid.slice(), ring);
    const all = new Set(bones);
    const left = new Set(bones);
    const near = (set: Set<number>, p: number) => ring.filter((step) => set.has(p + step)).length;
    const ends = new Set(bones.filter((p) => near(all, p) === 1));
    const reach = (x: number, y: number, nx: number, ny: number) => {
      let far = 0;
      while (far < em && inside(x + nx * far, y + ny * far)) far += 0.5;
      return far;
    };

    while (left.size) {
      const free = [...left];
      const start = free.find((p) => ends.has(p)) ?? free.reduce((a, b) => (near(left, b) < near(left, a) ? b : a));
      const path = walk(left, start, ring, wide);
      const closed = path.length > 24 && ring.some((step) => path[path.length - 1]! + step === start);
      let way = path.map((p): Point => [p % wide, Math.floor(p / wide)]);
      const middle = way[way.length >> 1]!;
      const narrow = Math.min(...[0, 1, 2, 3].map((n) => {
        const turn = (n * Math.PI) / 4;
        return reach(...middle, Math.cos(turn), Math.sin(turn)) + reach(...middle, -Math.cos(turn), -Math.sin(turn));
      }));
      if (path.length < Math.max(4, narrow * 0.72) && free.length < bones.length) continue;
      way = smooth(smooth(way, 5, closed), 4, closed);
      const stretch = (tip: Point, behind: Point) => {
        const [dx, dy] = [tip[0] - behind[0], tip[1] - behind[1]];
        const long = Math.hypot(dx, dy) || 1;
        const more: Point[] = [];
        for (let far = 1; far < narrow * 1.1 && inside(tip[0] + (dx / long) * far, tip[1] + (dy / long) * far); far++) more.push([tip[0] + (dx / long) * far, tip[1] + (dy / long) * far]);
        return more;
      };
      if (closed) way.push(way[0]!, way[1]!);
      else {
        const back = Math.min(6, way.length - 1);
        if (ends.has(path[path.length - 1]!)) way.push(...stretch(way[way.length - 1]!, way[way.length - 1 - back]!));
        if (ends.has(start)) way.unshift(...stretch(way[0]!, way[back]!).reverse());
      }

      const rungs: { x: number; y: number; nx: number; ny: number; a: number; b: number }[] = [];
      let due = 0;
      for (let n = 1; n < way.length; n++) {
        const [x, y] = way[n]!;
        due += Math.hypot(x - way[n - 1]![0], y - way[n - 1]![1]);
        if (due < thread * 0.92) continue;
        due = 0;
        const [p, q] = [way[Math.max(0, n - 5)]!, way[Math.min(way.length - 1, n + 5)]!];
        const long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const [nx, ny] = [-(q[1] - p[1]) / long, (q[0] - p[0]) / long];
        rungs.push({ x, y, nx, ny, a: reach(x, y, nx, ny), b: reach(x, y, -nx, -ny) });
      }
      rungs.forEach(({ x, y, nx, ny, a, b }, n) => {
        const around = rungs.slice(Math.max(0, n - 7), n + 8).map((each) => Math.min(each.a, each.b)).sort((p, q) => p - q);
        const most = around[around.length >> 1]! * 1.45 + 1.5;
        const [up, down] = [Math.min(a, most) + chance(n) * 0.9, Math.min(b, most) + chance(n + 0.5) * 0.9];
        const side = n % 2 ? 1 : -1;
        const [from, to] = side > 0 ? [up, down] : [down, up];
        sew(x + nx * from * side, y + ny * from * side, x - nx * to * side, y - ny * to * side, false);
      });
    }
    plans.set(sign, lines);
    return lines;
  }

  function lay() {
    ruler.font = font;
    const words = text.trim().split(/\s+/).filter(Boolean);
    const long = (line: string) => ruler.measureText(line).width;
    let best: string[] = [];
    let most = 0;
    for (const room of new Set(words.flatMap((_, from) => words.slice(from).map((__, more) => long(words.slice(from, from + more + 1).join(' ')))))) {
      const lines: string[] = [];
      for (const word of words) {
        const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
        if (lines.length && long(longer) <= room + 0.5) lines[lines.length - 1] = longer;
        else lines.push(word);
      }
      const fit = Math.min((width * 0.94) / Math.max(...lines.map(long)), height / (lines.length * em * 1.02), 1.4);
      if (fit > most) [best, most] = [lines, fit];
    }
    toScale = most || toScale || 1;
    places = best.flatMap((line, row) => {
      const parts = Array.from(new Intl.Segmenter().segment(line), ({ segment }) => segment);
      const from = width / 2 - (long(line) * toScale) / 2;
      const toY = height / 2 + ((row - (best.length - 1) / 2) * 1.02 + 0.27) * em * toScale;
      return parts.map((sign, n) => ({ sign, toX: from + long(parts.slice(0, n).join('')) * toScale, toY })).filter(({ sign }) => sign.trim());
    });
    places.forEach((place, n) => {
      const letter = letters[n];
      if (letter?.sign === place.sign) Object.assign(letter, place);
    });
    finished = false;
  }

  function sew(budget: number) {
    let room = budget;
    while (room > 0) {
      let common = 0;
      while (common < letters.length && common < places.length && letters[common]!.sign === places[common]!.sign) common++;
      const letter = letters[letters.length - 1];
      if (letter && letters.length > common) {
        const cut = Math.min(letter.sewn, room * 5);
        letter.sewn -= cut;
        room -= cut / 5 + 0.01;
        if (letter.sewn <= 0) letters.pop();
      } else if (letter && letter.sewn < letter.lines.length) {
        const more = Math.min(letter.lines.length - letter.sewn, room);
        letter.sewn += more;
        room -= more;
      } else if (letters.length < places.length) {
        const place = places[letters.length]!;
        letters.push({ ...place, x: place.toX, y: place.toY, sewn: 0, lines: plan(place.sign) });
      } else return true;
    }
    return false;
  }

  function pin(busy: boolean, seconds: number) {
    const letter = letters[letters.length - 1];
    const line = letter?.lines[Math.max(0, Math.ceil(letter.sewn) - 1)];
    if (!letter || !line) return;
    const end: Point = [letter.x + (line.x + line.dx) * scale, letter.y + (line.y + line.dy) * scale];
    const park: Point = [Math.min(width - 30, end[0] + 34), Math.min(height - 8, letter.toY + em * scale * 0.24)];
    const goal = busy ? end : park;
    const ease = calm.matches ? 1 : 1 - Math.exp(-(busy ? 60 : 9) * seconds);
    needle = [needle[0] + (goal[0] - needle[0]) * ease, needle[1] + (goal[1] - needle[1]) * ease];
    const lift = busy ? Math.abs(Math.sin(time * 24)) * 17 : 0;
    const [x, y] = [needle[0], needle[1] - lift];
    const long = 74;
    const [tx, ty] = [x + long * 0.54, y - long * 0.84];
    brush.save();
    brush.lineCap = 'round';
    brush.strokeStyle = 'rgb(40 24 6 / 0.2)';
    brush.lineWidth = 4;
    brush.beginPath();
    brush.moveTo(needle[0] + lift * 0.5, needle[1] + 2);
    brush.lineTo(needle[0] + long * 0.86, needle[1] - long * 0.34);
    brush.stroke();
    brush.strokeStyle = dark;
    brush.lineWidth = Math.max(1.6, thick);
    brush.beginPath();
    brush.moveTo(...end);
    brush.bezierCurveTo(end[0] + 8, end[1] + 34, tx + 34, ty + 46, tx - 3, ty + 5);
    brush.stroke();
    brush.translate(x, y);
    brush.rotate(Math.atan2(ty - y, tx - x));
    brush.fillStyle = '#cfd6dc';
    brush.beginPath();
    brush.moveTo(0, 0);
    brush.quadraticCurveTo(long * 0.5, -3.2, long, -2.5);
    brush.quadraticCurveTo(long + 5, 0, long, 2.5);
    brush.quadraticCurveTo(long * 0.5, 3.2, 0, 0);
    brush.fill();
    brush.fillStyle = '#4c545e';
    brush.fillRect(long - 9, -0.9, 8, 1.8);
    brush.restore();
  }

  function draw(busy: boolean, seconds: number) {
    brush.clearRect(0, 0, width, height);
    const { thread, relief } = read();
    thick = thread * scale;
    const under = new Path2D();
    const body = new Path2D();
    const lit = Array.from({ length: tones }, () => new Path2D());
    for (const { x: ox, y: oy, sewn, lines } of letters) {
      const whole = Math.ceil(sewn);
      for (let n = 0; n < whole; n++) {
        const { x, y, dx, dy, under: below } = lines[n]!;
        const part = Math.min(1, sewn - n);
        const [ax, ay] = [ox + x * scale, oy + y * scale];
        const [bx, by] = [dx * scale * part, dy * scale * part];
        const path = below ? under : body;
        path.moveTo(ax, ay);
        path.lineTo(ax + bx, ay + by);
        if (below) continue;
        const [lx, ly] = [lightX - ax - bx / 2, lightY - ay - by / 2];
        const along = (bx * lx + by * ly) / ((Math.hypot(bx, by) || 1) * (Math.hypot(lx, ly) || 1));
        const across = 1 - along * along;
        const tone = Math.min(tones - 1, Math.floor((across * across * 0.86 + chance(n) * 0.14) * tones));
        const centre = 1 / 2 + along / tones + along / tones;
        const half = 1 / 2 - 1 / tones - Math.abs(along) / tones;
        lit[tone]!.moveTo(ax + bx * (centre - half), ay + by * (centre - half));
        lit[tone]!.lineTo(ax + bx * (centre + half), ay + by * (centre + half));
      }
    }
    brush.lineCap = 'round';
    brush.strokeStyle = 'rgb(54 34 8 / 0.13)';
    for (const step of [1, 0.55]) {
      brush.save();
      brush.translate(relief * scale * step * 0.5, relief * scale * step);
      brush.lineWidth = thick * 1.4 + relief * scale * (1.6 - step);
      brush.stroke(body);
      brush.restore();
    }
    brush.strokeStyle = dark;
    brush.lineWidth = thick * 1.15;
    brush.stroke(under);
    brush.lineWidth = thick * 1.18;
    brush.stroke(body);
    brush.lineCap = 'butt';
    brush.lineWidth = thick * 0.8;
    lit.forEach((path, n) => {
      brush.strokeStyle = colours[n]!;
      brush.stroke(path);
    });
    pin(busy, seconds);
  }

  function tick(now: number) {
    const seconds = Math.max(0.001, Math.min((now - last) / 1000, 0.032));
    last = now;
    time += seconds;
    const still = calm.matches;
    const done = sew(still ? Infinity : read().pace * seconds);
    const ease = still ? 1 : 1 - Math.exp(-11 * seconds);
    let moving = 0;
    const near = (from: number, to: number) => {
      moving = Math.max(moving, Math.abs(to - from));
      return from + (to - from) * ease;
    };
    for (const letter of letters) [letter.x, letter.y] = [near(letter.x, letter.toX), near(letter.y, letter.toY)];
    scale += (toScale - scale) * ease;
    [lightX, lightY] = [near(lightX, toLightX), near(lightY, toLightY)];
    const from = needle;
    draw(!done, seconds);
    moving = Math.max(moving, Math.hypot(needle[0] - from[0], needle[1] - from[1]) * 4);
    if (done && !finished) {
      finished = true;
      tell();
    }
    frame = !still && (!done || moving > 0.2) ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !width) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function dye() {
    const { shine } = read();
    const style = getComputedStyle(root);
    const thread = style.getPropertyValue('--thread').trim();
    font = `${style.fontStyle} ${style.fontWeight} ${em}px ${style.fontFamily}`;
    dark = `color-mix(in oklab, ${thread}, black 34%)`;
    colours = Array.from({ length: tones }, (_, n) => `color-mix(in oklab, ${thread}, ${n < 3 ? `black ${(3 - n) * 7}%` : `white ${Math.round((((n - 3) / (tones - 4)) ** 1.5) * shine)}%`})`);
  }

  function rest() {
    [toLightX, toLightY] = [width * 0.2, -height * 0.35];
  }

  let cut = 0;
  function renew() {
    dye();
    if (cut !== read().thread) {
      cut = read().thread;
      plans.clear();
      for (const letter of letters) {
        const whole = letter.sewn >= letter.lines.length;
        letter.lines = plan(letter.sign);
        letter.sewn = whole ? letter.lines.length : Math.min(letter.sewn, letter.lines.length);
      }
    }
  }

  function fit() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    [width, height] = [root.clientWidth, root.clientHeight];
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    brush.setTransform(ratio, 0, 0, ratio, 0, 0);
    renew();
    lay();
    rest();
    [scale, lightX, lightY] = [toScale, toLightX, toLightY];
    for (const letter of letters) [letter.x, letter.y] = [letter.toX, letter.toY];
    needle = [places[0]?.toX ?? 0, places[0]?.toY ?? 0];
    if (letters.length) draw(false, 1);
    wake();
  }

  root.addEventListener('pointermove', (event) => {
    const box = root.getBoundingClientRect();
    [toLightX, toLightY] = [event.clientX - box.left, event.clientY - box.top];
    wake();
  }, listen);
  root.addEventListener('pointerleave', () => {
    rest();
    wake();
  }, listen);
  const resized = new ResizeObserver(fit);
  void document.fonts.ready.then(() => quit.signal.aborted || resized.observe(root));

  return {
    wake() {
      if (!width) return;
      renew();
      wake();
    },
    set(next: string) {
      if (next === text) return;
      text = next;
      if (!width) return;
      lay();
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      quit.abort();
    },
  };
}

const css = `
.sewing {
  --thread: #1f7355;
  position: relative;
  width: 100%;
  height: 100%;
  font-family: Georgia, 'Times New Roman', serif;
  font-style: italic;
  font-weight: 700;
}
.sewing canvas {
  display: block;
  width: 100%;
  height: 100%;
}
`;
