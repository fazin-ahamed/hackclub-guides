// Numbers in the docs that stay right by themselves. A docs page writes {{guideCount}}, and the build puts in the number
// that /api/v1/stats.json gives. Any name from that file works, with a dot for the ones inside: {{byDifficulty.beginner}}.
// Only the docs do this. Guides teach languages where {{ }} means something else.
import { getApiStats } from './api';
import type { Entry } from './content';
import { SITE } from './site';

const NUMBER = /\{\{([\w.]+)\}\}/g;

export async function withLiveNumbers(entry: Entry): Promise<Entry> {
  if (!/^docs(\/|$)/.test(entry.id) || !entry.body.includes('{{')) return entry;
  const stats = await getApiStats(SITE);
  const body = entry.body.replace(NUMBER, (written, name: string) => {
    const value = name.split('.').reduce<unknown>((from, key) => (from as Record<string, unknown> | undefined)?.[key], stats);
    if (typeof value !== 'number' && typeof value !== 'string') throw new Error(`${entry.filePath}: ${written} is not in /api/v1/stats.json`);
    return String(value);
  });
  return { ...entry, body };
}
