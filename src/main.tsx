import './style.css';
import { render, type ComponentType } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import index, { faces, type Entry } from 'virtual:index';
import { MOVED } from './moved';
import { symbol, wordmark } from './mark';
import { BASE, here } from './site';
import { setSound, sounding } from './sound';
import { Finder, Link } from './ui';

document.head.insertAdjacentHTML('beforeend', `<style>${faces}</style>`);
// Links from the earlier site kept the catalogue at the root.
if (here() === '/' && /[?&](q|in|need)=/.test(location.search)) history.replaceState(null, '', `${BASE}/library/${location.search}`);

for (const [old, now] of Object.entries(MOVED)) if (here().startsWith(`/c/${old}`)) history.replaceState(null, '', `${BASE}/c/${now}/`);

const PAGES: Record<string, () => Promise<ComponentType<{ entry: Entry }>>> = {
  home: () => import('./home').then((m) => m.Home), library: () => import('./library').then((m) => m.Library), detail: () => import('./detail').then((m) => m.Detail), studio: () => import('./studio').then((m) => m.Studio), docs: () => import('./docs').then((m) => m.Docs),
};
const loaded: Record<string, ComponentType<{ entry: Entry }>> = {};
const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 600));

const TITLES: Record<string, string> = { library: 'Library', studio: 'Studio', docs: 'Docs' };

/** A wrong address still leads somewhere: the components whose names come closest. */
function Lost({ path }: { path: string }) {
  const words = path.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2), near = index.map((e) => ({ e, n: words.filter((w) => e.id.includes(w) || e.tags.some((t) => t.includes(w))).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 4);
  return <main id="main" tabIndex={-1} class="nothing lost"><h1>There is no such page</h1><p>{near.length ? 'These come close:' : 'The address may be old or mistyped.'}</p>{near.length > 0 && <ul>{near.map(({ e }) => <li key={e.id}><Link to={`/c/${e.id}/`}>{e.name}</Link></li>)}</ul>}<p><Link to="/library/">See all components</Link></p></main>;
}

const sign = wordmark(['PARALLEX']).replace('preserveAspectRatio="none" ', '');
function App() {
  const [path, setPath] = useState(here), [visit, setVisit] = useState(0), [, ready] = useState(0), [failed, setFailed] = useState(false), [sound, hear] = useState(sounding), first = useRef(true);
  useEffect(() => { const on = () => { setPath(here()); setVisit((v) => v + 1); }; addEventListener('popstate', on); return () => removeEventListener('popstate', on); }, []);
  const id = path.match(/^\/c\/([\w-]+)\/?$/)?.[1], entry = index.find((e) => e.id === id), name = entry ? 'detail' : path === '/' ? 'home' : /^\/(library|studio|docs)\/?$/.exec(path)?.[1] ?? '';
  useEffect(() => { if (name && !loaded[name]) PAGES[name]!().then((p) => { loaded[name] = p; ready((n) => n + 1); idle(() => { for (const [k, get] of Object.entries(PAGES)) if (!loaded[k]) void get().then((p) => { loaded[k] = p; }, () => undefined); }); }, () => setFailed(true)); }, [name]);
  useEffect(() => { document.title = entry ? `${entry.name} - Parallex` : TITLES[name] ? `${TITLES[name]} - Parallex` : 'Parallex: interface components with depth'; if (first.current) { first.current = false; return; } if (!location.hash) scrollTo(0, 0); document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true }); }, [path]);
  const Page = loaded[name];
  return <>
    <a class="skip" href="#main">Skip to content</a>
    <header class={name ? `on-${name}` : ''}><Link to="/" class="brand" aria-label="Parallex, home"><span dangerouslySetInnerHTML={{ __html: symbol }} /></Link>
      <nav aria-label="Main"><Link to="/library/" aria-current={name === 'library' ? 'page' : undefined}>Library</Link><Link to="/studio/" aria-current={name === 'studio' ? 'page' : undefined}>Studio</Link><Link to="/docs/" aria-current={name === 'docs' ? 'page' : undefined}>Docs</Link><button class="find" onClick={() => dispatchEvent(new Event('find'))}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5.5 5.5" /></svg><span>Find</span><kbd>{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd></button><a class="source" href="https://github.com/obstinix/parallex">Source</a></nav></header>
    {!name ? <Lost path={path} />
      : Page ? <Page key={entry ? entry.id : `${name}${visit}`} entry={entry!} /> : <main id="main" tabIndex={-1} class="nothing" aria-busy={!failed}>{!failed && <p class="waiting" role="status"><span dangerouslySetInnerHTML={{ __html: symbol }} />Loading</p>}{failed && <p>This page did not load. <button class="link" onClick={() => location.reload()}>Try again</button></p>}</main>}
    <footer><div class="cols"><p>Components with depth, in plain HTML, CSS and JavaScript.</p>
      <div><h2>Pages</h2><ul><li><Link to="/library/">Library</Link></li><li><Link to="/studio/">Studio</Link></li><li><Link to="/docs/">Docs</Link></li></ul></div>
      <div><h2>Look for</h2><ul><li><Link to="/library/?show=Signature">Signature pieces</Link></li><li><Link to="/library/?does=3D+or+shader">3D and shaders</Link></li><li><Link to="/library/?does=Can+be+dragged">Things to drag</Link></li><li><Link to="/library/?does=No+script">No script at all</Link></li></ul></div>
      <div><h2>Project</h2><ul><li><a href="https://github.com/obstinix/parallex">Source</a></li><li><a href="https://github.com/obstinix/parallex/issues">Report a problem</a></li><li><a href="https://github.com/obstinix">Made by obstinix</a></li><li><button aria-pressed={sound} onClick={() => { setSound(!sound); hear(!sound); }}>Sound {sound ? 'on' : 'off'}</button></li></ul></div></div>
      <p class="legal"><span>MIT licence. Use the components in anything, with or without credit.</span><span>No accounts, no tracking.</span></p>
      <Link to="/" class="sign" aria-label="Parallex, back to the start"><span dangerouslySetInnerHTML={{ __html: sign }} /></Link></footer>
    <Finder />
  </>;
}
render(<App />, document.getElementById('app')!);
