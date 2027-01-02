'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'tuggernaut-tray';
const CHANGED = 'tuggernaut-tray-changed';
const none: string[] = [];
let text = '';
let ids = none;

export const idsIn = (given: string) => [...new Set(given.split(/[+, ]/).filter((id) => /^[a-z0-9-]+$/.test(id)))];

function read() {
  let now = '';
  try {
    now = localStorage.getItem(KEY) ?? '';
  } catch {
    return ids;
  }
  if (now !== text) {
    text = now;
    ids = idsIn(now);
  }
  return ids;
}

function subscribe(change: () => void) {
  window.addEventListener('storage', change);
  window.addEventListener(CHANGED, change);
  return () => {
    window.removeEventListener('storage', change);
    window.removeEventListener(CHANGED, change);
  };
}

export const useTray = () => useSyncExternalStore(subscribe, read, () => none);

export function setTray(next: string[]) {
  try {
    localStorage.setItem(KEY, next.join('+'));
  } catch {
    text = next.join('+');
    ids = next;
  }
  window.dispatchEvent(new Event(CHANGED));
}

export const putInTray = (id: string) => setTray([...read().filter((each) => each !== id), id]);
export const takeFromTray = (id: string) => setTray(read().filter((each) => each !== id));
