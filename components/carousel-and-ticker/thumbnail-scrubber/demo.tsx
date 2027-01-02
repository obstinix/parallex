import { useRef } from 'react';
import { ThumbnailScrubber } from './react.tsx';

const clockOf = (share: number) => {
  const minutes = Math.min(1439, Math.round(share * 1440));
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};
const between = (from: number, to: number, at: number) => {
  const t = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mixed = (a: string, b: string, share: number) => `color-mix(in oklab, ${a} ${(share * 100).toFixed(1)}%, ${b})`;

function pointAt(share: number) {
  const hour = share * 24;
  const high = Math.sin(((hour - 6) / 12) * Math.PI);
  const day = between(-0.22, 0.3, high);
  const glow = Math.exp(-((high / 0.2) ** 2));
  const sky = mixed('#c9d3dc', '#161a21', day);
  const dark = (share: number) => mixed('#14171c', sky, share);
  const level = 322 + Math.cos(((hour - 3) * 2 * Math.PI) / 12.4) * 17;
  const evening = hour > 17.6 && hour < 23.2;
  const lit = evening || (hour > 5.8 && hour < 7.4) ? '#e3b65c' : dark(0.86);
  const lamp = day < 0.45 ? '#e3b65c' : dark(0.5);
  const trips = [7.2, 10.33, 13.5, 16.6, 19.4];
  const trip = trips.find((start) => hour > start && hour < start + 1.5);
  const away = trip === undefined ? 0 : Math.sin(((hour - trip) / 1.5) * Math.PI);
  const ferry = 470 - away * 560;
  const way = trip !== undefined && hour > trip + 0.75 ? -1 : 1;
  const sun = { x: 60 + ((hour - 5) / 14) * 680, y: 268 - high * 214 };
  const moon = { x: 60 + (((hour + 7) % 24) / 14) * 680, y: 268 + high * 190 };
  return `<path d="M0 0h800v460H0Z" fill="${sky}"/>
    <path d="M0 196h800v130H0Z" fill="#9a4f2b" opacity="${(glow * 0.34).toFixed(3)}"/><path d="M0 246h800v80H0Z" fill="#c9973a" opacity="${(glow * 0.5).toFixed(3)}"/>
    <circle cx="${sun.x.toFixed(1)}" cy="${sun.y.toFixed(1)}" r="27" fill="${mixed('#eef0f2', '#c9973a', between(0.1, 0.6, high))}"/>
    <circle cx="${moon.x.toFixed(1)}" cy="${moon.y.toFixed(1)}" r="18" fill="#dde1e5" opacity="${(1 - day).toFixed(3)}"/>
    <path d="M0 292q120-40 230-14t210-6 180 6 180 0v60H0Z" fill="${dark(0.3)}"/>
    <path d="M0 ${level.toFixed(1)}h800V460H0Z" fill="${mixed(dark(0.5), '#1d4e9e', 0.78)}"/>
    <g transform="translate(${ferry.toFixed(1)} ${(level + 3).toFixed(1)}) scale(${way} 1)"><path d="M-74 0H62l20-24H-74Z" fill="${dark(0.95)}"/><path d="M-62-24v-26H18l10 26ZM-44-50v-16h34v16Z" fill="${mixed('#eef0f2', dark(0.6), 0.3 + day * 0.7)}"/><path d="M-52-42h10v8h-10ZM-34-42h10v8h-10ZM-16-42H-6v8h-10Z" fill="${day < 0.5 ? '#e3b65c' : dark(0.8)}"/></g>
    <path d="M540 460V304h260v156Z" fill="${dark(0.92)}"/><path d="M552 304v-9h236v9Z" fill="${dark(0.8)}"/>
    <path d="M600 295v-72l42-30 42 30v72ZM700 295v-56h74v56Z" fill="${dark(0.88)}"/><path d="M614 238h16v20h-16ZM654 238h16v20h-16ZM718 254h16v18h-16Z" fill="${lit}"/>
    <path d="M566 295V212m0 0h-16" stroke="${dark(0.92)}" stroke-width="5"/><circle cx="548" cy="218" r="8" fill="${lamp}"/>
    <path d="M556 318v70M590 318v70" stroke="${dark(0.7)}" stroke-width="6"/><path d="M0 ${(level + 26).toFixed(1)}h800" stroke="${sky}" stroke-width="2" stroke-dasharray="60 46 22 90" opacity=".5"/>`;
}

const hours = Array.from({ length: 16 }, (_, index) => <svg key={index} viewBox="240 120 460 300" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: pointAt((index + 0.5) / 16) }} />);

const css = `
.harlow { position: relative; width: min(760px, 92vw, 142vh); }
.harlow .whole { display: block; width: 100%; height: auto; }
.harlow output { position: absolute; top: 14px; left: 18px; font-size: clamp(30px, 6vw, 52px); font-weight: 600; font-stretch: 84%; letter-spacing: -0.035em; line-height: 1; font-variant-numeric: tabular-nums; color: #fff; mix-blend-mode: difference; }
.scrub-thumb svg { width: auto; }
`;

export function Demo(props: object) {
  const scene = useRef<SVGSVGElement>(null);
  const clock = useRef<HTMLOutputElement>(null);
  return (
    <div className="harlow">
      <style>{css}</style>
      <ThumbnailScrubber
        label="Time of day at Harlow Point"
        {...props}
        thumbs={hours}
        say={clockOf}
        onScrub={(share) => {
          scene.current!.innerHTML = pointAt(share);
          clock.current!.textContent = clockOf(share);
        }}
      >
        <svg ref={scene} className="whole" viewBox="0 0 800 460" role="img" aria-label="A ferry, a quay and two houses" />
      </ThumbnailScrubber>
      <output ref={clock} aria-hidden="true" />
    </div>
  );
}
