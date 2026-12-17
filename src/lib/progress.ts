// How far someone got in each guide: the steps they ticked off and the step they were reading last.
// It lives in this browser only (localStorage) and is never sent anywhere, so there's nothing to sign in to.
export type GuideProgress = {
  done: string[]; // ids of the step headings ticked off
  total: number; // how many steps the guide had when it was last opened
  last?: string; // the step heading they were reading last
  at: number; // when they last opened the guide (ms)
};

const KEY = 'hcg:progress:v1';

export function readAll(): Record<string, GuideProgress> {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return all && typeof all === 'object' ? all : {};
  } catch {
    return {};
  }
}

export const read = (id: string): GuideProgress | undefined => readAll()[id];

export function write(id: string, p: GuideProgress | undefined) {
  const all = readAll();
  if (p) all[id] = p;
  else delete all[id];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Private windows can refuse storage; progress then lasts for this visit only.
  }
  dispatchEvent(new CustomEvent('guides:progress'));
}

// Ticked steps that still exist in the guide (a guide can lose a step when it is edited).
export const doneCount = (p: GuideProgress | undefined, steps?: string[]) =>
  p ? (steps ? p.done.filter((s) => steps.includes(s)).length : p.done.length) : 0;
