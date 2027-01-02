import type { Capsule, Layout, PartId, Spec } from './layout.ts';

export type Marble = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  at: 'lift' | 'run';
  air: number;
  long: number;
  behind: boolean;
  ghost: number;
  still: number;
  markX: number;
  markY: number;
  stuck: number;
  throws: number;
  age: number;
  counted: boolean;
  rang: number;
  colour: number;
  zest: number;
};
export type Piece = Spec & { homeX: number; homeY: number; hit: number; lifted: number };
export type Told =
  | { kind: 'hit'; part: PartId; index: number; power: number; x: number; y: number }
  | { kind: 'throw' | 'land' | 'launch'; x: number; y: number }
  | { kind: 'knock'; power: number };
export type World = ReturnType<typeof createWorld>;

const SUBSTEPS = 4;
const COLOURS = 5;
const LONGEST_TRIP = 2600;

export function createWorld(layout: Layout, seed = 11) {
  const { width, height, marble: R, gravity, peg } = layout;
  let random = seed;
  const chance = () => {
    random = (random * 16807) % 2147483647;
    return random / 2147483647;
  };

  const parts: Piece[] = layout.parts.map((part) => ({ ...part, homeX: part.x, homeY: part.y, hit: 0, lifted: 0 }));
  const by = Object.fromEntries(parts.map((part) => [part.id, part])) as Partial<Record<PartId, Piece>>;
  const marbles: Marble[] = Array.from({ length: layout.marbles }, (_, index) => ({
    x: layout.liftX,
    y: layout.top + 40 + index * (R * 2 + 18),
    vx: 0,
    vy: 0,
    turn: 0,
    at: 'lift',
    air: 0,
    long: 0,
    behind: false,
    ghost: 0,
    still: 0,
    markX: 0,
    markY: 0,
    stuck: 0,
    throws: 0,
    age: 0,
    counted: false,
    rang: 0,
    colour: index % COLOURS,
    zest: 0.9 + ((index * 7) % 15) * 0.016,
  }));

  const state = {
    on: true,
    count: 0,
    thrown: 0,
    volume: 62,
    progress: 0,
    tab: 0,
    dial: 236,
    dialSpeed: 0,
    bell: 0,
    bellSpeed: 0,
    checked: false,
    rating: 0,
    time: 0,
  };
  const told: Told[] = [];
  const riding = { tabs: null as Marble | null, volume: null as Marble | null, progress: null as Marble | null, rating: null as Marble | null };
  let tabMarks = [0.28, 0.5, 0.72];
  let release = 0;

  function touch(marble: Marble, [x1, y1, x2, y2, r]: Capsule, px: number, py: number, bounce: number) {
    const [ax, ay] = [px + x1, py + y1];
    const [dx, dy] = [x2 - x1, y2 - y1];
    const along = Math.max(0, Math.min(1, ((marble.x - ax) * dx + (marble.y - ay) * dy) / (dx * dx + dy * dy)));
    const ox = marble.x - ax - dx * along;
    const oy = marble.y - ay - dy * along;
    const away = Math.hypot(ox, oy) || 0.001;
    const deep = r + R - away;
    if (deep <= 0) return null;
    const [nx, ny] = [ox / away, oy / away];
    marble.x += nx * deep;
    marble.y += ny * deep;
    const into = marble.vx * nx + marble.vy * ny;
    if (into < 0) {
      const back = into < -0.9 ? 1 + bounce : 1;
      marble.vx -= nx * into * back;
      marble.vy -= ny * into * back;
    }
    return { along, power: -into, nx, ny };
  }

  function pace(marble: Marble, way: number, speed: number) {
    const wanted = (way || 1) * speed * (R / 13) * marble.zest;
    marble.vx += (wanted - marble.vx) * 0.045;
  }

  function launch(marble: Marble, send: Piece) {
    const pocket = by.pocket;
    if (!pocket) return;
    const time = layout.flight;
    const goalX = pocket.x;
    const goalY = pocket.y - pocket.tall * 0.3;
    marble.vx = (goalX - marble.x) / time;
    marble.vy = (goalY - marble.y - 0.5 * gravity * (time + 1 / SUBSTEPS) * time) / time;
    marble.air = marble.long = time - 3;
    marble.throws++;
    marble.behind = false;
    marble.counted = false;
    state.thrown++;
    state.checked = false;
    send.hit = 1;
    told.push({ kind: 'throw', x: marble.x, y: marble.y });
  }

  function meet(marble: Marble, part: Piece) {
    const near = Math.max(part.wide, part.tall) * 0.62 + R + 20;
    if (Math.abs(marble.x - part.x) > near || Math.abs(marble.y - part.y) > near) return;
    part.solid.forEach((shape, index) => {
      const met = touch(marble, shape, part.x, part.y, part.bounce ?? 0.28);
      if (!met) return;
      if (met.power > 0.8) {
        part.hit = Math.min(1, part.hit + met.power * 0.16);
        told.push({ kind: 'hit', part: part.id, index, power: met.power, x: marble.x, y: marble.y });
      }
      const down = Math.sign(shape[3] - shape[1]) * Math.sign(shape[2] - shape[0]);
      if (part.id === 'switch') pace(marble, -1, 1.5);
      if (part.id === 'volume') {
        if (riding.volume?.at !== 'run' || riding.volume.ghost || Math.hypot(riding.volume.x - part.x, riding.volume.y - part.y) > part.wide * 0.56) riding.volume = marble;
        if (riding.volume === marble) state.volume += (met.along * 100 - state.volume) * 0.3;
        pace(marble, down, 1.9);
      }
      if (part.id === 'progress') {
        const over = riding.progress && Math.abs(riding.progress.x - part.x) > part.wide * 0.5 + R;
        if (!riding.progress || over || riding.progress.at !== 'run' || riding.progress.air) {
          riding.progress = marble;
          state.progress = 0;
        }
        if (riding.progress === marble) state.progress = Math.max(state.progress, met.along);
        pace(marble, down, 2);
      }
      if (part.id === 'tabs' && index === 0) {
        const share = (marble.x - part.x) / part.wide + 0.5;
        const next = tabMarks.filter((mark) => share > mark).length;
        const gone = !riding.tabs || riding.tabs.at !== 'run' || Math.abs(riding.tabs.x - part.x) > part.wide * 0.5 || Math.abs(riding.tabs.y - part.y) > part.tall * 0.72;
        if (gone) riding.tabs = marble;
        if (riding.tabs === marble && next !== state.tab) {
          state.tab = next;
          part.hit = Math.max(part.hit, 0.5);
          told.push({ kind: 'hit', part: 'tabs', index: 10 + next, power: 1, x: marble.x, y: marble.y });
        }
        pace(marble, down, 2.75);
      }
      if (part.id === 'check') pace(marble, down, 1.9);
      if (part.id === 'check' && !state.checked) {
        state.checked = true;
        part.hit = 1;
        told.push({ kind: 'hit', part: 'check', index: 1, power: 3, x: marble.x, y: marble.y });
      }
      if (part.id === 'rating') {
        if (riding.rating !== marble) {
          riding.rating = marble;
          state.rating = 0;
        }
        if (index + 1 > state.rating) {
          state.rating = index + 1;
          told.push({ kind: 'hit', part: 'rating', index: 20 + index, power: 2, x: marble.x, y: marble.y });
        }
        pace(marble, 1, 2.5);
      }
      if (part.id === 'dial') {
        const slide = marble.vx * -met.ny + marble.vy * met.nx;
        state.dialSpeed = Math.max(-9, Math.min(9, state.dialSpeed + slide * 0.16));
        marble.vx += 0.05;
      }
      if (part.id === 'send' && met.ny < -0.4 && !marble.air && marble.throws < 3 && marble.age < LONGEST_TRIP) launch(marble, part);
    });
  }

  function ring(marble: Marble) {
    const bell = by.bell;
    if (!bell || state.time - marble.rang < 60) return;
    const long = bell.tall * 0.5;
    const top = bell.y - bell.tall / 2;
    const [bx, by_] = [bell.x + Math.sin(state.bell) * long * 1.5, top + Math.cos(state.bell) * long * 1.5];
    if (Math.hypot(marble.x - bx, marble.y - by_) > 34 + R) return;
    marble.rang = state.time;
    state.bellSpeed += Math.sign(marble.vx || -1) * 0.07;
    bell.hit = 1;
    told.push({ kind: 'hit', part: 'bell', index: 0, power: 3, x: marble.x, y: marble.y });
  }

  function pass(marble: Marble) {
    const { pocket, count } = by;
    if (!pocket) return;
    const inside = Math.abs(marble.x - pocket.x) < pocket.wide * 0.44 && Math.abs(marble.y - pocket.y) < pocket.tall * 0.52;
    const counting = count && Math.abs(marble.x - count.x) < count.wide * 0.46 && Math.abs(marble.y - count.y) < count.tall * 0.5;
    marble.behind = marble.ghost > 0 || (!marble.air && (inside || (marble.counted && Boolean(counting))));
    if (inside && !marble.air && !marble.counted) marble.vx += ((pocket.x - marble.x) * 0.05 - marble.vx) * 0.24;
    if (!inside || marble.counted || marble.air || marble.y < pocket.y + pocket.tall * 0.2 || Math.abs(marble.x - pocket.x) > pocket.wide * 0.3) return;
    marble.counted = true;
    state.count++;
    pocket.hit = 1;
    if (count) count.hit = 1;
    marble.vx *= 0.2;
    told.push({ kind: 'land', x: marble.x, y: marble.y });
  }

  function nudge(marble: Marble) {
    marble.still++;
    if (marble.still < 64) return;
    const moved = Math.hypot(marble.x - marble.markX, marble.y - marble.markY);
    marble.still = 0;
    marble.markX = marble.x;
    marble.markY = marble.y;
    if (moved > R * 1.6 || marble.air) {
      marble.stuck = Math.max(0, marble.stuck - 1);
      return;
    }
    marble.stuck++;
    if (marble.stuck > 2 || marble.age > LONGEST_TRIP * 1.5) {
      marble.ghost = 90;
      marble.stuck = 0;
      return;
    }
    marble.vx += (chance() - 0.5) * 3 + (marble.x < width / 2 ? 1 : -1) * 0.6;
    marble.vy -= 2 + chance() * 1.4;
  }

  function home(marble: Marble) {
    marble.at = 'lift';
    marble.y = Math.max(marble.y, height * 0.86);
    Object.assign(marble, { vx: 0, vy: 0, air: 0, ghost: 0, behind: false, counted: false, throws: 0, age: 0, stuck: 0, still: 0 });
    for (const key of ['tabs', 'volume', 'progress', 'rating'] as const) if (riding[key] === marble) riding[key] = null;
  }

  function step() {
    state.time++;
    release--;
    for (const part of parts) part.hit *= 0.9;
    state.bell += state.bellSpeed;
    state.bellSpeed = (state.bellSpeed - Math.sin(state.bell) * 0.018) * 0.985;
    state.dial = (((state.dial + state.dialSpeed) % 360) + 360) % 360;
    state.dialSpeed = Math.abs(state.dialSpeed) < 0.02 ? 0 : state.dialSpeed * 0.985;

    let limit = layout.top;
    for (const marble of marbles.filter((each) => each.at === 'lift').sort((a, b) => a.y - b.y)) {
      marble.y = Math.max(limit, marble.y - layout.rise);
      marble.x += (layout.liftX - marble.x) * 0.2;
      limit = marble.y + R * 2 + 3;
      if (marble.y > layout.top + 1 || !state.on || release >= 0) continue;
      marble.at = 'run';
      marble.vx = -(1.3 + chance() * 0.9) * (R / 13);
      marble.vy = 0;
      marble.markX = marble.x;
      marble.markY = marble.y;
      release = layout.gap;
      told.push({ kind: 'launch', x: marble.x, y: marble.y });
    }

    for (const marble of marbles) {
      if (marble.at === 'lift') continue;
      marble.age++;
      for (let part = 0; part < SUBSTEPS; part++) {
        marble.vy += gravity / SUBSTEPS;
        marble.x += marble.vx / SUBSTEPS;
        marble.y += marble.vy / SUBSTEPS;
        if (marble.air) continue;
        layout.rails.forEach((rail, index) => {
          if (marble.ghost && index > 1) return;
          if (!touch(marble, rail, 0, 0, 0.3)) return;
          if (index === 0 && marble.vx < 2.6) marble.vx += 0.014;
          if (index > 1) pace(marble, Math.sign(rail[3] - rail[1]) * Math.sign(rail[2] - rail[0]), 2);
        });
        if (!marble.ghost) for (const piece of parts) meet(marble, piece);
      }
      if (marble.air) marble.air--;
      if (marble.ghost && (marble.ghost > 1 || marble.y > height * 0.82)) marble.ghost--;
      ring(marble);
      pass(marble);
      nudge(marble);
      marble.turn += marble.vx / R;
      if (marble.x < R + 4) {
        marble.x = R + 4;
        marble.vx = Math.abs(marble.vx) * 0.5;
      }
      const ceiling = marble.x > layout.liftIn && marble.y < height * 0.5 && !marble.air;
      if (ceiling && marble.vx > 0 && marble.y > layout.top + 60) marble.vx *= -0.6;
      if ((marble.x > layout.liftIn && marble.y > height * 0.55) || marble.y > height + 40 || marble.x > width + 60) home(marble);
    }

    for (let i = 0; i < marbles.length; i++) {
      for (let j = i + 1; j < marbles.length; j++) {
        const [a, b] = [marbles[i]!, marbles[j]!];
        if (a.at !== 'run' || b.at !== 'run' || a.air || b.air || a.ghost || b.ghost) continue;
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const away = Math.hypot(dx, dy);
        if (away >= R * 2 || away === 0) continue;
        const deep = (R * 2 - away) / 2;
        const [nx, ny] = [dx / away, dy / away];
        a.x -= nx * deep;
        a.y -= ny * deep;
        b.x += nx * deep;
        b.y += ny * deep;
        const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (into >= 0) continue;
        if (into < -0.6) told.push({ kind: 'knock', power: -into });
        a.vx += nx * into * 0.8;
        a.vy += ny * into * 0.8;
        b.vx -= nx * into * 0.8;
        b.vy -= ny * into * 0.8;
      }
    }
  }

  const clampTo = (part: Piece, x: number, y: number): [number, number] => [
    Math.min(layout.liftX - 34 - part.wide / 2, Math.max(part.wide / 2 + 8, x)),
    Math.min(layout.rails[0]![1] - part.tall / 2 - R * 1.1, Math.max(layout.top - 34 + part.tall / 2, y)),
  ];

  const meets = (part: Piece, x: number, y: number) =>
    parts.some(
      (other) =>
        other !== part &&
        Math.abs(other.x - x) < (other.wide + part.wide) / 2 - 6 &&
        Math.abs(other.y - y) < (other.tall + part.tall) / 2 - 6,
    );

  function rest(part: Piece, x: number, y: number): [number, number] {
    const [u, v] = [Math.round((x - part.homeX) / peg) + 0, Math.round((y - part.homeY) / peg) + 0];
    let best: [number, number] | null = null;
    let least = Infinity;
    for (let reach = 0; reach < 26; reach++) {
      for (let i = -reach; i <= reach; i++) {
        for (let j = -reach; j <= reach; j++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== reach) continue;
          const spot: [number, number] = [part.homeX + (u + i) * peg, part.homeY + (v + j) * peg];
          const [cx, cy] = clampTo(part, ...spot);
          const atHome = spot[0] === part.homeX && spot[1] === part.homeY;
          if ((!atHome && (Math.abs(cx - spot[0]) > 1 || Math.abs(cy - spot[1]) > 1)) || meets(part, ...spot)) continue;
          const away = Math.hypot(spot[0] - x, spot[1] - y);
          if (away < least) [least, best] = [away, spot];
        }
      }
      if (best && least < reach * peg) break;
    }
    return best ?? [part.homeX, part.homeY];
  }

  function press() {
    const { send } = by;
    if (!send) return false;
    const near = marbles
      .filter((marble) => marble.at === 'run' && !marble.air && !marble.ghost && Math.abs(marble.x - send.x) < send.wide * 0.8 && marble.y < send.y && marble.y > send.y - send.tall * 2.4)
      .sort((a, b) => Math.hypot(a.x - send.x, a.y - send.y) - Math.hypot(b.x - send.x, b.y - send.y))[0];
    if (near) launch(near, send);
    return Boolean(near);
  }

  return {
    press,
    free: (part: Piece, x: number, y: number) => !meets(part, x, y),
    layout,
    parts,
    by,
    marbles,
    state,
    step,
    rest,
    clampTo,
    marksAt(marks: number[]) {
      tabMarks = marks;
    },
    hear() {
      return told.splice(0);
    },
    settle(steps: number) {
      for (let n = 0; n < steps; n++) {
        step();
        told.length = 0;
      }
    },
  };
}
