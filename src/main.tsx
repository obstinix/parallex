import './style.css';
import { render, type ComponentType } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import index, { faces, type Entry } from 'virtual:index';
import { MOVED } from './moved';
import { symbol } from './mark';
import { BASE, here } from './site';
import { Finder, Link } from './ui';

document.head.insertAdjacentHTML('beforeend', `<style>${faces}</style>`);
// Links from the earlier site kept the catalogue at the root.
if (here() === '/' && /[?&](q|in|need)=/.test(location.search)) history.replaceState(null, '', `${BASE}/library/${location.search}`);

for (const [old, now] of Object.entries(MOVED)) if (here().startsWith(`/c/${old}`)) history.replaceState(null, '', `${BASE}/c/${now}/`);

const PAGES: Record<string, () => Promise<ComponentType<{ entry: Entry }>>> = {
  home: () => import('./home').then((m) => m.Home), library: () => import('./library').then((m) => m.Library), detail: () => import('./detail').then((m) => m.Detail),
};
const loaded: Record<string, ComponentType<{ entry: Entry }>> = {};
const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 600));

function App() {
  const [path, setPath] = useState(here), [visit, setVisit] = useState(0), [, ready] = useState(0), [failed, setFailed] = useState(false), first = useRef(true);
  useEffect(() => { const on = () => { setPath(here()); setVisit((v) => v + 1); }; addEventListener('popstate', on); return () => removeEventListener('popstate', on); }, []);
  const id = path.match(/^\/c\/([\w-]+)\/?$/)?.[1], entry = index.find((e) => e.id === id), name = entry ? 'detail' : path === '/' ? 'home' : /^\/library\/?$/.test(path) ? 'library' : '';
  useEffect(() => { if (name && !loaded[name]) PAGES[name]!().then((p) => { loaded[name] = p; ready((n) => n + 1); idle(() => { for (const [k, get] of Object.entries(PAGES)) if (!loaded[k]) void get().then((p) => { loaded[k] = p; }, () => undefined); }); }, () => setFailed(true)); }, [name]);
  useEffect(() => { document.title = entry ? `${entry.name} - Parallex` : name === 'library' ? 'Library - Parallex' : 'Parallex: interface components with depth'; if (first.current) { first.current = false; return; } scrollTo(0, 0); document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true }); }, [path]);
  const Page = loaded[name];
  return <>
    <a class="skip" href="#main">Skip to content</a>
    <header class={name}><Link to="/" class="brand" aria-label="Parallex, home"><span dangerouslySetInnerHTML={{ __html: symbol }} /></Link>
      <nav aria-label="Main"><Link to="/library/" aria-current={name === 'library' ? 'page' : undefined}>Library</Link><button onClick={() => dispatchEvent(new Event('find'))}>Find<kbd>{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd></button><a href="https://github.com/obstinix/parallex">Source</a></nav></header>
    {!name ? <main id="main" tabIndex={-1} class="nothing"><h1>There is no such page</h1><p><Link to="/library/">See all components</Link></p></main>
      : Page ? <Page key={entry ? entry.id : `${name}${visit}`} entry={entry!} /> : <main id="main" tabIndex={-1} class="nothing" aria-busy={!failed}>{failed && <p>This page did not load. <button class="link" onClick={() => location.reload()}>Try again</button></p>}</main>}
    <footer><p>MIT licence. Use the components in anything, with or without credit.</p><p>Made by <a href="https://github.com/obstinix">obstinix</a></p></footer>
    <Finder />
  </>;
}
render(<App />, document.getElementById('app')!);
