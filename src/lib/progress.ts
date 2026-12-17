// Which steps of a guide someone has ticked off, kept in their own browser (nothing is sent anywhere).
// The step list on the right, the "Mark step done" buttons in the guide and the home page's
// "Pick up where you left off" all read and write it here, so they always agree.

export type Saved = { title: string; href: string; done: string[]; total: number; at: number };

const PREFIX = 'guides:progress:';
const EVENT = 'guides:progress';

function read(key: string): Saved | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    return v && Array.isArray(v.done) ? v : null;
  } catch {
    return null;
  }
}

export function load(path = location.pathname): Saved | null {
  return read(PREFIX + path);
}

export function setDone(step: string, done: boolean, meta: { title: string; total: number }, path = location.pathname) {
  const now = load(path) ?? { title: meta.title, href: path, done: [], total: meta.total, at: 0 };
  const set = new Set(now.done);
  if (done) set.add(step);
  else set.delete(step);
  const next: Saved = { ...now, title: meta.title, total: meta.total, done: [...set], at: Date.now() };
  try {
    if (next.done.length) localStorage.setItem(PREFIX + path, JSON.stringify(next));
    else localStorage.removeItem(PREFIX + path);
  } catch {
    /* private mode: ticks just don't stick */
  }
  dispatchEvent(new CustomEvent(EVENT, { detail: next }));
  return next.done;
}

export function onChange(fn: () => void) {
  addEventListener(EVENT, fn);
  addEventListener('storage', (e) => e.key?.startsWith(PREFIX) && fn());
}

// Guides with some steps ticked but not all, newest first.
export function unfinished(): Saved[] {
  const out: Saved[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(PREFIX)) continue;
      const v = read(k);
      if (v && v.done.length < v.total) out.push(v);
    }
  } catch {
    /* no storage */
  }
  return out.sort((a, b) => b.at - a.at);
}
