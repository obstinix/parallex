import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import index, { faces } from 'virtual:index';
import { CORNERS, cssFile, DEFAULT_LOOK, designFile, MOTION, PALETTES, TYPES, type Component, type Look } from './core';
import { load } from './preview';
import { dress, showcase, SHOWN } from './showcase';
import { BASE, keepLook, own, savedLook, setOwn } from './site';
import { click } from './sound';
import { Copy, Link, Tabs } from './ui';

const STEPS = ['Colour', 'Type', 'Corners', 'Motion', 'Take it'] as const;
const SPEED: Record<string, string> = { Normal: 'As drawn', Calm: 'Half speed', Quick: 'Double speed' };

function Options<T extends string>({ name, all, at, set, show }: { name: string; all: readonly T[]; at: string; set: (v: T) => void; show: (v: T) => preact.ComponentChildren }) {
  return <div class={`options ${name.toLowerCase()}`} role="radiogroup" aria-label={name}>{all.map((v) => <label key={v}><input type="radio" name={`studio-${name}`} checked={v === at} onChange={() => set(v)} /><span>{show(v)}</span></label>)}</div>;
}

export function Studio() {
  const [look, setLook] = useState(savedLook), [step, setStep] = useState<string>('Colour'), [file, setFile] = useState('CSS variables'), [doc, setDoc] = useState(''), [failed, setFailed] = useState(false), [mine, setMine] = useState(own), [house, setHouse] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null), latest = useRef(look);
  useEffect(() => { Promise.all(SHOWN.map((id) => load(index.find((e) => e.id === id)!))).then((all) => { const map = new Map(all.map((c) => [c.id, c])); setDoc(showcase((id) => map.get(id) as Component, latest.current).replace('<style>', `<style>${faces}</style><script>addEventListener('click',(e)=>{if(e.target.closest?.('a[href]'))e.preventDefault()},true);addEventListener('submit',(e)=>e.preventDefault())</script><style>`)); }, () => setFailed(true)); }, []);
  useEffect(() => { const d = frame.current?.contentDocument; if (d?.body) dress(d, house ? DEFAULT_LOOK : look); }, [look, house, mine]);
  const change = (next: Partial<Look>) => { const l = { ...look, ...next }; latest.current = l; setLook(l); keepLook(l); click(1.1); };
  const paint = (hex: string) => { if (!/^#[0-9a-f]{6}$/i.test(hex)) return; setOwn(hex); setMine(hex); const l = { ...look, palette: 'Yours' }; latest.current = l; setLook(l); keepLook(l); };
  const text = useMemo(() => file === 'DESIGN.md' ? designFile(look, location.origin + BASE) : cssFile(look), [look, file, mine]), save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = file === 'DESIGN.md' ? 'DESIGN.md' : 'parallex.css'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const hold = { onPointerDown: () => setHouse(true), onPointerUp: () => setHouse(false), onPointerLeave: () => setHouse(false), onKeyDown: (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') setHouse(true); }, onKeyUp: () => setHouse(false), onBlur: () => setHouse(false) };
  return <main id="main" tabIndex={-1} class="studio">
    <section class="desk"><h1>{step === 'Take it' ? 'Take it with you' : step === 'Colour' ? 'One colour, loud' : step === 'Type' ? 'Pick a voice' : step === 'Corners' ? 'Sharp or soft' : 'Set the pace'}</h1>
      <Tabs name="What to change" names={STEPS} at={step} set={setStep} />
      <div class="drawer" role="tabpanel" aria-label={step}>
        {step === 'Colour' && <><Options name="Palette" all={Object.keys(PALETTES)} at={look.palette} set={(palette) => change({ palette })} show={(name) => { const t = PALETTES[name]![look.dark ? 'dark' : 'light']; return <><i style={{ background: t[0] }}><b style={{ background: t[1] }} /><b style={{ background: t[2] }} /><b style={{ background: t[5] }} /></i><em>{name}</em></>; }} />
          <div class="own"><label for="own">Your colour</label><input id="own" type="color" value={mine} onInput={(e) => paint(e.currentTarget.value)} /><input aria-label="Your colour as a hex code" value={mine} maxLength={7} spellcheck={false} onChange={(e) => paint(e.currentTarget.value.trim().replace(/^(?!#)/, '#'))} /></div>
          <label class="tick"><input type="checkbox" checked={look.dark} onChange={(e) => change({ dark: e.currentTarget.checked })} /><span>Dark first</span></label></>}
        {step === 'Type' && <Options name="Type" all={Object.keys(TYPES)} at={look.type} set={(type) => change({ type })} show={(name) => <><strong style={{ fontFamily: TYPES[name]!.display }}>Night ferry</strong><em style={{ fontFamily: TYPES[name]!.body }}>{name}. Boats leave when the bell rings.</em></>} />}
        {step === 'Corners' && <Options name="Corners" all={Object.keys(CORNERS)} at={look.corners} set={(corners) => change({ corners })} show={(name) => <><i style={{ borderTopRightRadius: `calc(${CORNERS[name]} * 3)` }} /><em>{name}, {CORNERS[name] === '0px' ? 'no rounding' : CORNERS[name]}</em></>} />}
        {step === 'Motion' && <Options name="Motion" all={Object.keys(MOTION)} at={look.motion} set={(motion) => change({ motion })} show={(name) => <><i class="lane"><b style={{ animationDuration: `${1.6 * +MOTION[name]!}s` }} /></i><em>{name}. {SPEED[name]}</em></>} />}
        {step === 'Take it' && <><Tabs name="File" names={['CSS variables', 'DESIGN.md']} at={file} set={setFile} />
          <p>{file === 'DESIGN.md' ? 'For coding agents. Put it in the root of your project and they follow your look. It uses the open DESIGN.md format.' : 'For your page. Paste it once, and every component you copy follows it.'}</p>
          <pre tabIndex={0} aria-label={file}><code>{text}</code></pre><div class="row"><Copy text={text} what={file} /><button class="button plain" onClick={save}>Download</button></div></>}
      </div>
      <p class="foot">Every preview and every file you copy now wears this look. {JSON.stringify(look) !== JSON.stringify(DEFAULT_LOOK) && <button class="link" onClick={() => change(DEFAULT_LOOK)}>Back to the house look</button>}</p></section>
    <section class="page" aria-label="A page in this look">
      {failed ? <p class="notice" role="alert">The page did not load. <button class="link" onClick={() => location.reload()}>Try again</button></p> : doc ? <div class="sight"><iframe ref={frame} title="A page made of library components" srcdoc={doc} onLoad={() => { const d = frame.current?.contentDocument; if (d) dress(d, latest.current); }} /></div> : <p class="notice" role="status">Setting the page</p>}
      <div class="under"><button class="button" {...hold} aria-pressed={house}>Hold to compare with the house look</button><p>Made of {SHOWN.length} pieces, among them <Link to="/c/closing-call/">Closing call</Link>, <Link to="/c/event-ticket/">Event ticket</Link> and <Link to="/c/ranked-bars/">Ranked bars</Link></p></div></section>
  </main>;
}
