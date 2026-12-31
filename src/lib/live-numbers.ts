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
    const [key, inside] = name.split('.');
    const found = stats[key as keyof typeof stats];
    // A kind nobody has right now, like "upcoming" programs, isn't in the file at all. That is a 0, not a mistake.
    const value = inside && typeof found === 'object' ? (found[inside] ?? 0) : found;
    if (typeof value !== 'number' && typeof value !== 'string') throw new Error(`${entry.filePath}: ${written} is not in /api/v1/stats.json`);
    return String(value);
  });
  return { ...entry, body };
}
