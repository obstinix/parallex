import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import index, { faces } from 'virtual:index';
import { contrast, CORNERS, cssFile, DEFAULT_LOOK, designFile, MOTION, PALETTES, tailwindFile, tokenFile, TYPES, type Component, type Look } from './core';
import { load } from './preview';
import { dress, SCENES, showcase, shown } from './showcase';
import { BASE, keepLook, own, savedLook, setOwn } from './site';
import { click } from './sound';
import { Copy, Tabs } from './ui';

const STEPS = ['Looks', 'Colour', 'Type', 'Shape', 'Take it'] as const;
const SPEED: Record<string, string> = { Normal: 'As drawn', Calm: 'Half speed', Quick: 'Double speed' };
const FILES: Record<string, { name: string; text: (l: Look) => string; use: string }> = {
  'CSS variables': { name: 'parallex.css', text: cssFile, use: 'For your page. Paste it once, and every component you copy follows it.' },
  Tailwind: { name: 'app.css', text: tailwindFile, use: 'For Tailwind CSS 4. It adds classes such as bg-page, text-ink and rounded-look.' },
  Tokens: { name: 'tokens.json', text: tokenFile, use: 'For design tools. It uses the format of the Design Tokens Community Group.' },
  'DESIGN.md': { name: 'DESIGN.md', text: (l) => designFile(l, location.origin + BASE), use: 'For coding agents. Put it in the root of your project and they follow your look.' },
};
/** Whole looks to start from. */
const LOOKS: Record<string, Look> = {
  House: DEFAULT_LOOK,
  'Night shift': { palette: 'Key', dark: true, type: 'Recursive', corners: 'Square', motion: 'Quick' },
  Newsprint: { palette: 'Paper', dark: false, type: 'Fraunces and Figtree', corners: 'Square', motion: 'Calm' },
  Regatta: { palette: 'Cobalt', dark: false, type: 'Archivo', corners: 'Soft', motion: 'Normal' },
  'Corner shop': { palette: 'Marigold', dark: false, type: 'Bricolage and Figtree', corners: 'Round', motion: 'Quick' },
  Greenhouse: { palette: 'Fern', dark: false, type: 'Fraunces and Figtree', corners: 'Round', motion: 'Calm' },
  'Late show': { palette: 'Coral', dark: true, type: 'Anybody and Schibsted', corners: 'Soft', motion: 'Normal' },
  Orchard: { palette: 'Plum', dark: false, type: 'Bricolage and Figtree', corners: 'Soft', motion: 'Normal' },
};
const same = (a: Look, b: Look) => (Object.keys(DEFAULT_LOOK) as (keyof Look)[]).every((k) => a[k] === b[k]);
/** A look fits in a link: palette, half, type, corners, motion, and the colour if it is your own. */
const pack = (l: Look) => [l.palette, l.dark ? 'dark' : 'light', l.type, l.corners, l.motion, ...(l.palette === 'Yours' ? [own.slice(1)] : [])].join('~');
function arrived(): Look {
  const [palette, half, type, corners, motion, hex] = (new URLSearchParams(location.search).get('look') ?? '').split('~');
  if (!palette || !(palette in PALETTES) || !type || !(type in TYPES) || !corners || !(corners in CORNERS) || !motion || !(motion in MOTION)) return savedLook();
  if (hex && /^[0-9a-f]{6}$/i.test(hex)) setOwn(`#${hex}`);
  const look = { palette, dark: half === 'dark', type, corners, motion }; keepLook(look); return look;
}

function Options<T extends string>({ name, all, at, set, show }: { name: string; all: readonly T[]; at: string; set: (v: T) => void; show: (v: T) => preact.ComponentChildren }) {
  return <div class={`options ${name.toLowerCase()}`} role="radiogroup" aria-label={name}>{all.map((v) => <label key={v}><input type="radio" name={`studio-${name}`} checked={v === at} onChange={() => set(v)} /><span>{show(v)}</span></label>)}</div>;
}
function Mini({ look }: { look: Look }) {
  const t = PALETTES[look.palette]![look.dark ? 'dark' : 'light'], r = CORNERS[look.corners]!;
  return <i class="mini" aria-hidden="true" style={{ background: t[0], color: t[2], fontFamily: TYPES[look.type]!.display }}><strong>Night ferry</strong><b style={{ background: t[1], borderRadius: r }}><s style={{ background: t[4] }} /><s style={{ background: t[4], width: '60%' }} /></b><b style={{ background: t[5], borderRadius: r }} /></i>;
}

export function Studio() {
  const [look, setLook] = useState(arrived), [past, setPast] = useState<{ look: Look; own: string }[]>([]), [step, setStep] = useState<string>('Looks'), [file, setFile] = useState('CSS variables'), [doc, setDoc] = useState(''), [failed, setFailed] = useState(false), [mine, setMine] = useState(own), [house, setHouse] = useState(false), [scene, setScene] = useState('Website'), [width, setWidth] = useState('Full');
  const frame = useRef<HTMLIFrameElement>(null), latest = useRef(look), painted = useRef(0);
  useEffect(() => { if (location.search) history.replaceState(null, '', `${BASE}/studio/`); }, []);
  useEffect(() => { let on = true; setDoc(''); Promise.all(shown(scene).map((id) => load(index.find((e) => e.id === id)!))).then((all) => { if (!on) return; const map = new Map(all.map((c) => [c.id, c])); setDoc(showcase((id) => map.get(id) as Component, latest.current, scene).replace('<style>', `<style>${faces}</style><script>addEventListener('click',(e)=>{if(e.target.closest?.('a[href]'))e.preventDefault()},true);addEventListener('submit',(e)=>e.preventDefault())</script><style>`)); }, () => on && setFailed(true)); return () => { on = false; }; }, [scene]);
  useEffect(() => { const d = frame.current?.contentDocument; if (d?.body) dress(d, house ? DEFAULT_LOOK : look); }, [look, house, mine]);
  const wear = (l: Look) => { latest.current = l; setLook(l); keepLook(l); };
  const change = (next: Partial<Look>) => { const l = { ...look, ...next }; if (same(l, look)) return; setPast([...past.slice(-30), { look, own: mine }]); wear(l); click(1.1); };
  const paint = (hex: string) => { if (!/^#[0-9a-f]{6}$/i.test(hex)) return; if (Date.now() - painted.current > 900) setPast([...past.slice(-30), { look, own: mine }]); painted.current = Date.now(); setOwn(hex); setMine(hex); wear({ ...look, palette: 'Yours' }); };
  const undo = () => { const last = past.at(-1); if (!last) return; setPast(past.slice(0, -1)); setOwn(last.own); setMine(last.own); wear(last.look); click(.8); };
  const shuffle = () => { const any = (o: object, not: string) => { const k = Object.keys(o).filter((x) => x !== not && x !== 'Yours'); return k[Math.floor(Math.random() * k.length)]!; }; change({ palette: any(PALETTES, look.palette), dark: Math.random() < .4, type: any(TYPES, look.type), corners: any(CORNERS, look.corners), motion: any(MOTION, '') }); };
  const text = useMemo(() => FILES[file]!.text(look), [look, file, mine]), save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = FILES[file]!.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const hold = { onPointerDown: () => setHouse(true), onPointerUp: () => setHouse(false), onPointerLeave: () => setHouse(false), onKeyDown: (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') setHouse(true); }, onKeyUp: () => setHouse(false), onBlur: () => setHouse(false) };
  const t = PALETTES[look.palette]![look.dark ? 'dark' : 'light'], named = Object.keys(LOOKS).find((k) => same(LOOKS[k]!, look)) ?? '';
  const pairs = [['Text on the page', t[2], t[0]], ['Quiet text', t[3], t[0]], ['Text on a card', t[2], t[1]], ['The button', t[6], t[5]]] as const;
  return <main id="main" tabIndex={-1} class="studio">
    <section class="desk"><div class="title"><h1>{named || `${look.palette}${look.dark ? ' at night' : ''}`}</h1><p>{look.type}, {look.corners.toLowerCase()} corners, {look.motion.toLowerCase()} pace</p></div>
      <div class="moves"><button class="button" onClick={shuffle}>Shuffle</button><button class="button plain" disabled={!past.length} onClick={undo}>Undo</button><Copy plain what="link" text={() => `${location.origin}${BASE}/studio/?look=${encodeURIComponent(pack(look))}`} /></div>
      <Tabs name="What to change" names={STEPS} at={step} set={setStep} />
      <div class="drawer" role="tabpanel" aria-label={step}>
        {step === 'Looks' && <Options name="Whole" all={Object.keys(LOOKS)} at={named} set={(n) => change(LOOKS[n]!)} show={(n) => <><Mini look={LOOKS[n]!} /><em>{n}</em></>} />}
        {step === 'Colour' && <><Options name="Palette" all={Object.keys(PALETTES)} at={look.palette} set={(palette) => change({ palette })} show={(name) => { const c = PALETTES[name]![look.dark ? 'dark' : 'light']; return <><i style={{ background: c[0] }}><b style={{ background: c[1] }} /><b style={{ background: c[2] }} /><b style={{ background: c[5] }} /></i><em>{name}</em></>; }} />
          <div class="own"><label for="own">Your colour</label><input id="own" type="color" value={mine} onInput={(e) => paint(e.currentTarget.value)} /><input aria-label="Your colour as a hex code" value={mine} maxLength={7} spellcheck={false} onInput={(e) => paint(e.currentTarget.value.trim().replace(/^(?!#)/, '#'))} /></div>
          <label class="tick"><input type="checkbox" checked={look.dark} onChange={(e) => change({ dark: e.currentTarget.checked })} /><span>Dark first</span></label>
          <section class="ratios"><h2>Contrast</h2><ul>{pairs.map(([name, a, b]) => { const n = contrast(a, b); return <li key={name}><i style={{ color: a, background: b, fontFamily: TYPES[look.type]!.body }}>Aa</i><span>{name}</span><b>{n.toFixed(1)}</b><em>{n >= 7 ? 'AAA' : n >= 4.5 ? 'AA' : 'Large text only'}</em></li>; })}</ul></section></>}
        {step === 'Type' && <Options name="Type" all={Object.keys(TYPES)} at={look.type} set={(type) => change({ type })} show={(name) => <><strong style={{ fontFamily: TYPES[name]!.display }}>Night ferry</strong><em style={{ fontFamily: TYPES[name]!.body }}>{name}. Boats leave when the bell rings.</em></>} />}
        {step === 'Shape' && <><h2 class="small">Corners</h2><Options name="Corners" all={Object.keys(CORNERS)} at={look.corners} set={(corners) => change({ corners })} show={(name) => <><i style={{ borderRadius: CORNERS[name], background: t[5] }} /><em>{name}, {CORNERS[name] === '0px' ? 'no rounding' : CORNERS[name]}</em></>} />
          <h2 class="small">Pace</h2><Options name="Motion" all={Object.keys(MOTION)} at={look.motion} set={(motion) => change({ motion })} show={(name) => <><i class="lane"><b style={{ animationDuration: `${1.6 * +MOTION[name]!}s`, background: t[5] }} /></i><em>{name}. {SPEED[name]}</em></>} /></>}
        {step === 'Take it' && <><Tabs name="File" names={Object.keys(FILES)} at={file} set={setFile} /><p>{FILES[file]!.use}</p>
          <div class="row"><Copy text={text} what={file} /><button class="button plain" onClick={save}>Download</button></div><pre tabIndex={0} aria-label={file}><code>{text}</code></pre></>}
      </div>
      <p class="foot">Every preview and every file you copy now wears this look. {!same(look, DEFAULT_LOOK) && <button class="link" onClick={() => change(DEFAULT_LOOK)}>Back to the house look</button>}</p></section>
    <section class="page" aria-label="A page in this look">
      <div class="over"><Tabs name="Page" names={SCENES} at={scene} set={setScene} /><div class="tabs" role="group" aria-label="Width">{['Full', 'Phone'].map((w) => <button key={w} aria-pressed={w === width} onClick={() => setWidth(w)}>{w}</button>)}</div></div>
      {failed ? <p class="notice" role="alert">The page did not load. <button class="link" onClick={() => location.reload()}>Try again</button></p> : doc ? <div class={`sight${width === 'Phone' ? ' phone' : ''}`}><iframe ref={frame} title="A page made of library components" srcdoc={doc} onLoad={() => { const d = frame.current?.contentDocument; if (d) dress(d, latest.current); }} /></div> : <p class="notice" role="status">Setting the page</p>}
      <div class="under"><button class="button" {...hold} aria-pressed={house}>Hold to compare with the house look</button><p>{shown(scene).length} pieces from the library, unchanged. Only their variables differ.</p></div></section>
  </main>;
}
