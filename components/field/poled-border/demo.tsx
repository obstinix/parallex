import { PoledBorder } from './react.tsx';

const css = `
.crossing { box-sizing: border-box; width: min(400px, 76vw); padding: 30px; }
.crossing h2 { margin: 0; font-size: clamp(30px, 8vw, 44px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.04em; line-height: 0.95; }
.crossing p { margin: 14px 0 24px; }
.crossing label { display: block; margin-bottom: 6px; font-size: 16px; font-weight: 600; }
.crossing input { box-sizing: border-box; width: 100%; height: 48px; padding: 0 14px; border: 0; border-radius: 10px; background: var(--background); color: inherit; font: inherit; }
.crossing button { width: 100%; height: 48px; margin-top: 16px; border: 0; border-radius: 10px; background: var(--foreground); color: var(--card); font: inherit; font-weight: 600; cursor: pointer; }
.crossing :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
`;

export const Demo = (props: object) => (
  <PoledBorder {...props}>
    <style>{css}</style>
    <form className="crossing" onSubmit={(event) => event.preventDefault()}>
      <h2>Night crossing</h2>
      <p>The last boat leaves at 23:40. It waits for no one except you.</p>
      <label htmlFor="crossing-name">Who should it wait for?</label>
      <input id="crossing-name" name="name" type="text" autoComplete="off" />
      <button type="submit">Hold the boat</button>
    </form>
  </PoledBorder>
);
