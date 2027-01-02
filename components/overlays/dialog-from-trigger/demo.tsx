import { useState } from 'react';
import { DialogFromTrigger } from './react.tsx';

const css = `
.survey { position: relative; box-sizing: border-box; width: 100%; height: 100vh; min-height: 340px; display: grid; place-content: center; text-align: center; }
.survey h1 { margin: 0; font-size: clamp(38px, 8vw, 84px); font-weight: 620; font-stretch: 84%; letter-spacing: -0.045em; line-height: 0.95; text-wrap: balance; }
.survey > p { margin: 12px 0 0; }
.survey .grown-trigger { position: absolute; }
.survey .rename { top: 24px; left: 24px; background: var(--card); color: var(--foreground); }
.survey .share { top: 24px; right: 24px; }
.survey .bin { right: 24px; bottom: 24px; background: var(--bronze); color: var(--background); }
.survey .grown-body { text-align: left; }
.survey .grown-body h2 { font-size: 28px; font-weight: 600; font-stretch: 86%; letter-spacing: -0.035em; line-height: 1.05; }
.survey .grown-body p { margin: 12px 0 0; line-height: 1.5; }
.survey .row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
.survey .row button { min-height: 46px; padding: 0 20px; border: 0; border-radius: 12px; background: var(--foreground); color: var(--card); font: inherit; font-weight: 600; cursor: pointer; }
.survey .row button.quiet { background: var(--background); color: var(--foreground); }
.survey label { display: grid; gap: 6px; margin-top: 18px; }
.survey input[type='text'] { box-sizing: border-box; width: 100%; height: 48px; padding: 0 14px; border: 1.5px solid var(--slate); border-radius: 12px; background: none; color: inherit; font: inherit; }
.survey label.pick { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 4px; }
.survey label.pick input { width: 20px; height: 20px; accent-color: var(--foreground); }
`;

export function Demo(props: object) {
  const [name, setName] = useState('Harbour survey');
  const [note, setNote] = useState('Sheet 14 of 31, drawn in March 1962');
  return (
    <div className="survey">
      <style>{css}</style>
      <h1>{name}</h1>
      <p role="status">{note}</p>
      <DialogFromTrigger {...props} className="rename" trigger="Rename" title="Rename this sheet" onClose={(answer, data) => answer === 'save' && setName(String(data.get('name')).trim() || name)}>
        <label>
          Name
          <input type="text" name="name" defaultValue={name} autoComplete="off" />
        </label>
        <div className="row">
          <button value="save">Save</button>
          <button value="" className="quiet">Leave it</button>
        </div>
      </DialogFromTrigger>
      <DialogFromTrigger {...props} className="share" trigger="Share" title="Who may open it?" onClose={(answer, data) => answer === 'share' && setNote(data.get('who') === 'all' ? 'Anyone with the link can look' : 'Only the harbour office can look')}>
        <div style={{ marginTop: 14 }}>
          <label className="pick">
            <input type="radio" name="who" value="office" defaultChecked />
            The harbour office
          </label>
          <label className="pick">
            <input type="radio" name="who" value="all" />
            Anyone with the link
          </label>
        </div>
        <div className="row">
          <button value="share">Share it</button>
        </div>
      </DialogFromTrigger>
      <DialogFromTrigger {...props} className="bin" trigger="Delete" title="Delete the only copy?" onClose={(answer) => answer === 'delete' && setNote('In the bin until Friday, then gone')}>
        <p>The paper original was lost in the 1987 flood. The bin keeps this scan for seven days.</p>
        <div className="row">
          <button value="" autoFocus>Keep it</button>
          <button value="delete" className="quiet">Delete</button>
        </div>
      </DialogFromTrigger>
    </div>
  );
}
