import { HandedOnTitle } from './react.tsx';

const leaving: [string, string, string][] = [
  ['Say goodbye to the host', 'Find Ines. Thank her for the soup, even if you had none.', 'Four minutes'],
  ['Say goodbye to the dog', 'He is under the coats. This is the real goodbye, and everybody knows it.', 'Ten minutes'],
  ['Do not say goodbye to Piet', 'He has just begun the one about the boat.', 'Saves forty minutes'],
  ['Do not go back for the umbrella', 'You are out. The door is shut. It is hardly raining.', 'No time at all'],
  ['Go back for the umbrella', 'Ines has made more soup.', 'Until about two'],
];

const sections = leaving.map(([title, text, time]) => ({
  title,
  body: (
    <>
      <p>{text}</p>
      <small>{time}</small>
    </>
  ),
}));

const css = `
.leave { width: 100%; height: 100vh; overflow-y: auto; container-type: size; background: var(--background); color: var(--foreground); scrollbar-width: none; }
.leave:focus-visible { outline: 2px solid var(--ring); outline-offset: -4px; }
.leave .relay { display: grid; grid-template-columns: 1.5fr 1fr; gap: 5cqw; padding: 0 5cqw; }
.leave .relay-title { top: 9cqh; align-self: start; font-size: clamp(38px, 11.4cqw, 168px); font-weight: 640; font-stretch: 80%; letter-spacing: -0.05em; line-height: 0.94; }
.leave .relay-slot { padding-bottom: 0.14em; }
.leave .relay-section { display: flex; flex-direction: column; justify-content: flex-end; min-height: 84cqh; padding-bottom: 12cqh; }
.leave .relay-section:last-child { min-height: 100cqh; }
.leave h2 { margin: 0 0 12px; font-size: 32px; }
.leave p { max-width: 24ch; margin: 0; font-size: clamp(20px, 2.6cqw, 32px); line-height: 1.22; }
.leave small { margin-top: 14px; color: var(--slate); font-size: 16px; }
@container (max-width: 640px) {
  .leave .relay { display: block; padding: 0 20px; }
  .leave .relay-title { z-index: 1; top: 22px; margin-top: 22px; font-size: 15.5cqw; }
  .leave .relay-title::before { position: absolute; z-index: -1; inset: -22px -20px -8px; background: var(--background); content: ''; }
  .leave .relay-section { min-height: 74cqh; }
}
`;

export const Demo = (props: object) => (
  <div className="leave" tabIndex={0} role="region" aria-label="How to leave a party">
    <style>{css}</style>
    <HandedOnTitle {...props} sections={sections} />
  </div>
);
