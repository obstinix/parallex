import { type Capsule, type Layout, type PartId, type Spec, type Stand, solidOf } from './layout.ts';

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
  aimed: boolean;
  rang: number;
  hold: number;
  on: PartId | null;
  share: number;
  colour: number;
  zest: number;
};
export type Piece = Spec & { homeX: number; homeY: number; hit: number; lifted: number; solid: Capsule[] };
export type Told =
  | { kind: 'hit'; part: PartId; power: number; x: number; y: number; way: number }
  | { kind: 'launch' | 'land' | 'latch' | 'tip'; x: number; y: number }
  | { kind: 'home'; number: number; colour: number }
  | { kind: 'knock'; power: number };
export type World = ReturnType<typeof createWorld>;

const SUBSTEPS = 4;
const COLOURS = 5;
const LONGEST_TRIP = 2600;
const PLAN: readonly PartId[] = ['tape-measure', 'pocket', 'tape-measure', 'jack-in-the-box'];

export function createWorld(layout: Layout, seed = 11) {
  const { width, height, marble: R, gravity, peg } = layout;
  let random = seed;
  const chance = () => {
    random = (random * 16807) % 2147483647;
    return random / 2147483647;
  };

  const state = { on: true, open: true, tape: layout.tape, jack: false, count: 0, thrown: 0, finished: 0, time: 0 };
  const solid = ({ id, size, atX, atY }: Spec) => solidOf(id, state as Stand).map(([x1, y1, x2, y2, r]): Capsule => [x1 * size + atX, y1 * size + atY, x2 * size + atX, y2 * size + atY, r * size]);
  const parts: Piece[] = layout.parts.map((part) => ({ ...part, homeX: part.x, homeY: part.y, hit: 0, lifted: 0, solid: solid(part) }));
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
    aimed: false,
    rang: 0,
    hold: 0,
    on: null,
    share: 0,
    colour: index % COLOURS,
    zest: 0.9 + ((index * 7) % 15) * 0.016,
  }));
  const told: Told[] = [];
  let release = 0;
  let turn = 0;

  function stand(next: Partial<Stand>) {
    Object.assign(state, next);
    for (const part of parts) part.solid = solid(part);
  }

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

  const spot = ({ x, y, atX, atY, size }: Piece, u: number, v: number) => [x + atX + u * size, y + atY + v * size] as const;

  function goalOf(id: PartId) {
    const part = by[id];
    if (!part) return null;
    if (id === 'tape-measure') return state.tape > 24 ? spot(part, -74 - state.tape * 0.5, 2) : null;
    if (id === 'pocket') return spot(part, 0, -42);
    return state.jack ? spot(part, 88, -176) : spot(part, 6, -62);
  }

  function toss(marble: Marble, [goalX, goalY]: readonly [number, number]) {
    const far = Math.hypot(goalX - marble.x, goalY - marble.y);
    let time = Math.round(30 * Math.sqrt(0.3 / gravity) + far * 0.085);
    const rise = () => (goalY - marble.y - 0.5 * gravity * (time + 1 / SUBSTEPS) * time) / time;
    while (rise() > -2.6 && time < 130) time++;
    marble.vx = (goalX - marble.x) / time;
    marble.vy = rise();
    marble.air = marble.long = time - 3;
    marble.throws++;
    marble.behind = false;
  }

  function spring(marble: Marble) {
    for (let n = 0; n < PLAN.length; n++) {
      const id = PLAN[(turn + n) % PLAN.length]!;
      const goal = goalOf(id);
      if (!goal || goal[1] < marble.y - 30 || Math.abs(goal[0] - marble.x) > width * 0.62) continue;
      turn = (turn + n + 1) % PLAN.length;
      toss(marble, goal);
      marble.aimed = id === 'pocket';
      marble.counted = false;
      if (marble.aimed) state.thrown++;
      return true;
    }
    return false;
  }

  const fresh = (marble: Marble) => !marble.air && marble.throws < 4 && marble.age < LONGEST_TRIP;

  function meet(marble: Marble, part: Piece) {
    const near = Math.max(part.wide, part.tall) * 0.62 + R + 20;
    if (Math.abs(marble.x - part.x) > near || Math.abs(marble.y - part.y) > near) return;
    const { id } = part;
    part.solid.forEach((shape, index) => {
      if (marble.air) return;
      const met = touch(marble, shape, part.x, part.y, id === 'umbrella' ? 0.6 : 0.28);
      if (!met) return;
      const way = Math.sign(marble.vx) || 1;
      if (met.power > 0.8) {
        part.hit = Math.min(1, part.hit + met.power * 0.16);
        told.push({ kind: 'hit', part: id, power: met.power, x: marble.x, y: marble.y, way });
      }
      const down = Math.sign(shape[3] - shape[1]) * Math.sign(shape[2] - shape[0]);
      if (id === 'umbrella') {
        if (state.open && met.ny < -0.35 && fresh(marble)) spring(marble);
      } else if (id === 'tape-measure') {
        if (index < 4) pace(marble, met.ny < -0.5 ? -1 : way, 1.6);
        else {
          marble.on = id;
          marble.share = met.along;
          pace(marble, down, 2.3);
        }
      } else if (id === 'music-box') {
        marble.on = id;
        marble.share = met.along;
        pace(marble, down, 1.9);
      } else if (id === 'wax-seal') {
        if (met.power > 0.8) marble.vx += 0.9 * (R / 13);
      } else if (id === 'jack-in-the-box') {
        if (state.jack) pace(marble, 1, 2);
        else {
          stand({ jack: true });
          told.push({ kind: 'latch', x: marble.x, y: marble.y });
          const printer = by['receipt-printer'];
          const goal = printer && spot(printer, -20, -96);
          if (goal && fresh(marble) && goal[1] > marble.y - 60) toss(marble, goal);
          else marble.vy = -6;
        }
      } else if (id === 'receipt-printer') {
        marble.on = id;
        pace(marble, 1, 2);
      }
    });
  }

  function weigh(marble: Marble) {
    const scale = by['letter-scale'];
    if (!scale) {
      marble.hold = 0;
      return false;
    }
    const [x, y] = spot(scale, 0, -163);
    const rest = y - R * 0.7;
    if (marble.hold) {
      marble.on = 'letter-scale';
      marble.hold--;
      marble.vx *= 0.9;
      marble.vx += (x - marble.x) * 0.012;
      marble.x += marble.vx;
      marble.y = rest - Math.abs(Math.sin(marble.hold * 0.3)) * Math.max(0, marble.hold - 52) * 0.5;
      marble.vy = 0;
      if (marble.hold) return true;
      const cord = by['pull-cord'];
      const left = cord ? spot(cord, 35, 260)[0] - marble.x : 0;
      const way = cord && Math.abs(left) < 320 ? Math.sign(left) : marble.x < width * 0.3 ? 1 : -1;
      marble.vx = way * (cord && way === Math.sign(left) ? 3.5 : 2.4) * (R / 13) ** 0.5;
      marble.vy = -2.9;
      marble.rang = state.time - 50;
      marble.still = 0;
      told.push({ kind: 'tip', x: marble.x, y: marble.y });
      return true;
    }
    if (marble.air || marble.ghost || marble.age > LONGEST_TRIP || marble.vy <= 0 || Math.abs(marble.x - x) > 62 * scale.size || marble.y < rest || marble.y > rest + R * 1.6 + marble.vy) return false;
    marble.hold = 66;
    scale.hit = 1;
    told.push({ kind: 'hit', part: 'letter-scale', power: marble.vy, x: marble.x, y: marble.y, way: 1 });
    marble.vx *= 0.3;
    return true;
  }

  function swing(marble: Marble) {
    const cord = by['pull-cord'];
    if (!cord || state.time - marble.rang < 60) return;
    const [x, top] = spot(cord, 35, 120);
    const low = spot(cord, 35, 312)[1];
    if (Math.abs(marble.x - x) > R + 9 || marble.y < top || marble.y > low + R) return;
    marble.rang = state.time;
    cord.hit = 1;
    told.push({ kind: 'hit', part: 'pull-cord', power: Math.hypot(marble.vx, marble.vy), x: marble.x, y: marble.y, way: Math.sign(marble.vx) || 1 });
    marble.vx *= 0.72;
  }

  function pass(marble: Marble) {
    const { pocket } = by;
    if (!pocket) return;
    const inside = Math.abs(marble.x - pocket.x) < pocket.wide * 0.44 && Math.abs(marble.y - pocket.y) < pocket.tall * 0.52;
    marble.behind = marble.ghost > 0 || (!marble.air && inside);
    if (inside && !marble.air && !marble.counted) marble.vx += ((pocket.x - marble.x) * 0.05 - marble.vx) * 0.24;
    if (!inside || marble.counted || marble.air || marble.y < pocket.y + pocket.tall * 0.2 || Math.abs(marble.x - pocket.x) > pocket.wide * 0.3) return;
    marble.counted = true;
    if (marble.aimed) state.count++;
    marble.aimed = false;
    pocket.hit = 1;
    marble.vx *= 0.2;
    told.push({ kind: 'land', x: marble.x, y: marble.y });
  }

  function nudge(marble: Marble) {
    if (marble.age > LONGEST_TRIP * 1.3 && !marble.ghost && !marble.air) marble.ghost = 90;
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
    state.finished++;
    told.push({ kind: 'home', number: state.finished, colour: marble.colour });
    Object.assign(marble, { vx: 0, vy: 0, air: 0, ghost: 0, hold: 0, on: null, behind: false, counted: false, aimed: false, throws: 0, age: 0, stuck: 0, still: 0 });
  }

  function step() {
    state.time++;
    release--;
    for (const part of parts) part.hit *= 0.9;

    let limit = layout.top;
    for (const marble of marbles.filter((each) => each.at === 'lift').sort((a, b) => a.y - b.y)) {
      marble.y = Math.max(limit, marble.y - layout.rise);
      marble.x += (layout.liftX - marble.x) * 0.2;
      limit = marble.y + R * 2 + 3;
      if (marble.y > layout.top + 1 || !state.on || release >= 0) continue;
      marble.at = 'run';
      marble.vx = -(3.6 + chance() * 0.5) * (R / 13);
      marble.vy = 0;
      marble.markX = marble.x;
      marble.markY = marble.y;
      release = layout.gap;
      told.push({ kind: 'launch', x: marble.x, y: marble.y });
    }

    for (const marble of marbles) {
      if (marble.at === 'lift') continue;
      marble.age++;
      marble.on = null;
      if (marble.hold && weigh(marble)) continue;
      for (let part = 0; part < SUBSTEPS; part++) {
        marble.vy += gravity / SUBSTEPS;
        marble.x += marble.vx / SUBSTEPS;
        marble.y += marble.vy / SUBSTEPS;
        if (marble.air) continue;
        layout.rails.forEach((rail, index) => {
          if (!touch(marble, rail, 0, 0, 0.3)) return;
          if (index === 0 && marble.vx < 2.6) marble.vx += 0.014;
        });
        if (!marble.ghost) for (const piece of parts) meet(marble, piece);
      }
      if (marble.air) marble.air--;
      if (marble.ghost && (marble.ghost > 1 || marble.y > height * 0.82)) marble.ghost--;
      weigh(marble);
      swing(marble);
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
        if (a.at !== 'run' || b.at !== 'run' || a.air || b.air || a.ghost || b.ghost || a.hold || b.hold) continue;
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
    Math.min(Math.max(part.homeY, layout.rails[0]![1] - part.tall / 2 - R * 1.1), Math.max(layout.top - 34 + part.tall / 2, y)),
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

  return {
    stand,
    free: (part: Piece, x: number, y: number) => !meets(part, x, y),
    layout,
    parts,
    by,
    marbles,
    state,
    step,
    rest,
    clampTo,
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
