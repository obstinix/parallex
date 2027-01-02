type Live = { values: any[]; turns: (() => void)[]; style: (string | number)[] };

const held = new Map<string, Live>();

export function hold(id: string, values: (string | number)[], style: (string | number)[]) {
  const made: Live = { values: [...values], turns: [], style };
  held.set(id, made);
  return made;
}

export function put(id: string, changed: Record<number, string>) {
  const live = held.get(id);
  if (!live) return;
  for (const [index, text] of Object.entries(changed)) live.values[Number(index)] = Number(text);
  for (const turn of live.turns) turn();
  const text = live.style.map((part) => (typeof part === 'number' ? String(live.values[part]) : part)).join('');
  const sheet = document.querySelector(`style[data-href~="${id}"]`);
  if (sheet && sheet.textContent !== text) sheet.textContent = text;
  window.dispatchEvent(new Event('resize'));
}
