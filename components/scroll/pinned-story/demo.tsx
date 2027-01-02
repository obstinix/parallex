import { useEffect, useRef } from 'react';
import { PinnedStory } from './react.tsx';

const steps = [
  { title: 'Locked', text: 'Five pins stand across the gap between barrel and body. While one of them does, nothing turns.' },
  { title: 'The key goes in', text: 'Every cut lifts a pin by a different amount. Halfway in, all of them are wrong.' },
  { title: 'They line up', text: 'At full depth all five breaks sit on one line. A wrong key misses it by a tenth of a millimetre.' },
  { title: 'It turns', text: 'Nothing crosses the gap any more. The barrel turns and draws the bolt.' },
];

const pins = [0, 1, 2, 3, 4].map((index) => ({ x: 214 + index * 46, cut: [22, 9, 27, 14, 19][index]!, long: 0 }));
for (const pin of pins) pin.long = 58 - (34 - pin.cut);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function bladeTop(along: number) {
  if (along > 250) return 34 - (along - 250) * 1.15;
  const near = pins.reduce((best, pin) => (Math.abs(pin.x - 150 - along) < Math.abs(best.x - 150 - along) ? pin : best));
  const aside = Math.abs(near.x - 150 - along);
  return Math.min(34, 34 - near.cut + Math.max(0, aside - 5) * 1.45);
}

const keyShape = () => {
  const top = Array.from({ length: 141 }, (_, i) => `${i * 2} ${(290 - Math.max(0, bladeTop(i * 2))).toFixed(1)}`);
  return `M0 306L${top.join('L')}L262 306Z`;
};

function drawLock(root: Element, progress: number) {
  const enter = clamp(progress * 3 - 0.02);
  const turn = clamp(progress * 3 - 2);
  const shift = -330 * (1 - enter);
  const set = (selector: string, value: string) => root.querySelector(selector)!.setAttribute('transform', value);
  set('.lock-key', `translate(${150 + shift} 0)`);
  set('.lock-bow', `translate(0 298) scale(1 ${Math.cos(turn * 1.5).toFixed(3)}) translate(0 -298)`);
  set('.lock-bolt', `translate(${-44 * turn} 0)`);
  pins.forEach((pin, index) => {
    const along = pin.x - 150 - shift;
    const under = along < 0 || along > 280 ? 0 : Math.max(0, bladeTop(along));
    const foot = 290 - under;
    const head = foot - pin.long;
    const group = root.querySelectorAll('.lock-pin')[index]!;
    group.children[0]!.setAttribute('d', `M${pin.x - 11} ${head}h22v${pin.long - 9}l-11 9-11 -9Z`);
    group.children[1]!.setAttribute('d', `M${pin.x - 11} ${head - 38}h22v36h-22Z`);
    const room = head - 40 - 96;
    const coil = Array.from({ length: 11 }, (_, i) => `${pin.x + (i % 2 ? 8 : -8)} ${(96 + (room * i) / 10).toFixed(1)}`);
    group.children[2]!.setAttribute('d', `M${coil.join('L')}`);
  });
  root.toggleAttribute('data-free', progress > 0.62);
}

const lock = `
  <path d="M170 70h290v292H170ZM181 232v96h268v-96ZM${pins.map((pin) => `${pin.x - 13} 84v150h26V84Z`).join('M')}" fill-rule="evenodd" class="lock-body"/>
  <g class="lock-bolt"><path d="M462 176h96v76h-96Z" class="lock-body"/></g>
  <path d="M181 232h268v96H181Z" class="lock-barrel"/>
  ${pins.map((pin) => `<path d="M${pin.x - 13} 232h26v64h-26Z" class="lock-hole"/>`).join('')}
  <g class="lock-key"><path d="${keyShape()}" class="lock-steel"/><g class="lock-bow"><path d="M0 284v28h-22c-8 26-40 40-70 34-34-7-54-36-48-66 6-30 36-50 70-44 24 4 42 24 48 48ZM-96 282a16 16 0 1 0 0 32 16 16 0 0 0 0-32Z" fill-rule="evenodd" class="lock-steel"/></g></g>
  ${pins.map(() => '<g class="lock-pin"><path class="lock-low"/><path class="lock-high"/><path class="lock-spring"/></g>').join('')}
  <path d="M176 231.5h278" class="lock-line"/>`;

const css = `
.lock-room { box-sizing: border-box; width: 100%; height: 100vh; overflow-y: auto; container-type: size; color: var(--foreground); scrollbar-width: none; }
.lock-room h3 { margin: 0; font-size: clamp(28px, 4.6cqw, 52px); font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1; }
.lock-room p { max-width: 30ch; margin: 14px 0 0; line-height: 1.5; }
.lock-room .pinned-steps { margin-left: clamp(20px, 6cqw, 72px); }
.lock-room svg { display: block; width: 100%; height: auto; max-height: 82cqh; }
.lock-body, .lock-high { fill: var(--foreground); }
.lock-barrel { fill: var(--card); }
.lock-hole { fill: var(--background); }
.lock-steel { fill: var(--slate); }
.lock-low { fill: var(--foreground); }
.lock-spring { fill: none; stroke: var(--foreground); stroke-width: 2; stroke-linejoin: round; }
.lock-line { stroke: var(--background); stroke-width: 3; }
[data-free] .lock-line { stroke: var(--peacock); }
`;

export function Demo(props: object) {
  const scene = useRef<SVGSVGElement>(null);
  useEffect(() => drawLock(scene.current!, 0), []);
  return (
    <div className="lock-room" tabIndex={0} role="region" aria-label="How a key opens a lock">
      <style>{css}</style>
      <PinnedStory {...props} steps={steps} onProgress={(progress) => drawLock(scene.current!, progress)}>
        <svg ref={scene} viewBox="0 50 580 330" role="img" aria-label="A lock cut open, with five pins above the keyway" dangerouslySetInnerHTML={{ __html: lock }} />
      </PinnedStory>
    </div>
  );
}
