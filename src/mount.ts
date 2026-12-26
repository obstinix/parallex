/** Runs a library component inside the page itself, for scenes an iframe cannot join, such as a shared 3D space. */
import type { Component } from './core.ts';

/** `still` runs it as for someone who asked for less motion: it draws once and stops. */
export function mount(c: Component, host: HTMLElement, still = false) {
  if (!document.getElementById(`css-${c.id}`)) { const s = document.createElement('style'); s.id = `css-${c.id}`; s.textContent = c.css; document.head.prepend(s); }
  host.innerHTML = c.html;
  // The script looks for its class in the whole page. Here it may only find the copy inside this host.
  const scope = new Proxy(document, { get: (d, k) => { if (k === 'querySelectorAll') return host.querySelectorAll.bind(host); const v = Reflect.get(d, k, d) as unknown; return typeof v === 'function' ? (v as () => void).bind(d) : v; } });
  if (c.js) new Function('document', 'matchMedia', c.js)(scope, still ? (q: string) => ({ matches: q.includes('reduce') }) : window.matchMedia.bind(window));
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { const c = clamp(t); return c * c * c * (c * (c * 6 - 15) + 10); };
export const between = (v: number, a: number, b: number) => ease((v - a) / (b - a));
export const settle = (t: number) => 1 - (1 - clamp(t)) ** 4;
