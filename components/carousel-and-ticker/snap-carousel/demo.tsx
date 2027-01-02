import { SnapCarousel } from './react.tsx';

const tools: { name: string; degrees: number; body: string; cut?: string; wire?: string }[] = [
  {
    name: 'Twist drill',
    degrees: 235,
    body: 'M50 6h20v62H50ZM47 72h26v98L60 190 47 170Z',
    cut: 'M44 104c10 1 24-9 32-26M44 132c10 1 24-9 32-26M44 160c10 1 24-9 32-26M52 184c10-3 18-12 24-22',
  },
  {
    name: 'Centre punch',
    degrees: 260,
    body: 'M49 6h22l5 7v112l-9 32-7 33-7-33-9-32V13Z',
    cut: 'M40 48l40 24M40 62l40 24M40 76l40 24M80 48 40 72M80 62 40 86M80 76 40 100M42 125h36',
  },
  {
    name: 'Cold chisel',
    degrees: 280,
    body: 'M49 6h22l6 8v98l8 72c-15 5-35 5-50 0l8-72V14Z',
    cut: 'M53 18v94l-2 16M67 18v94l2 16M34 168c16 5 36 5 52 0',
  },
  {
    name: 'Screwdriver',
    degrees: 295,
    body: 'M46 6h28c9 6 9 20 5 30-3 9-3 20 0 30 2 8-2 14-9 16H50c-7-2-11-8-9-16 3-10 3-21 0-30-4-10-4-24 5-30ZM53 86h14v9H53ZM56 95h8v70l5 12-2 13H53l-2-13 5-12Z',
    cut: 'M53 14v60M67 14v60M46 84h28',
  },
  {
    name: 'Coil spring',
    degrees: 305,
    body: 'M30 6h60v10H30ZM30 180h60v10H30Z',
    wire: 'M34 42 86 24M34 64 86 46M34 86 86 68M34 108 86 90M34 130 86 112M34 152 86 134M34 174 86 156',
  },
];

const css = `
.tool { display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; height: 100%; margin: 0; padding: 16px; border-radius: 20px; background: var(--card); color: var(--foreground); }
.tool svg { flex: 1; min-height: 0; width: 100%; padding-bottom: 16px; }
.tool figcaption { display: flex; justify-content: space-between; font-size: 15px; font-weight: 500; }
.tool-cut { color: var(--card); }
`;

export const Demo = (props: object) => (
  <>
    <style>{css}</style>
    <SnapCarousel label="Tools by temper" defaultIndex={2} width="min(680px, 92vw)" height="min(380px, 78vh)" {...props}>
      {tools.map(({ name, degrees, body, cut, wire }) => (
        <figure key={name} className="tool">
          <svg viewBox="0 0 120 196" aria-hidden="true">
            <path d={body} fill="currentColor" />
            {wire ? <path d={wire} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" /> : null}
            {cut ? <path d={cut} className="tool-cut" fill="none" stroke="currentColor" strokeWidth="2.4" /> : null}
          </svg>
          <figcaption>
            <span>{name}</span>
            <span>{degrees} °C</span>
          </figcaption>
        </figure>
      ))}
    </SnapCarousel>
  </>
);
