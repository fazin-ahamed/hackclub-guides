// Numbers in the docs that stay right by themselves. A docs page writes {{guideCount}}, and the build puts in the number
// that /api/v1/stats.json gives. Any name from that file works, with a dot for the ones inside: {{byDifficulty.beginner}}.
// {{guide:atari-breakout}} puts in everything the API gives for that guide, one field to a line.
// Only the docs do this. Guides teach languages where {{ }} means something else.
import { getApiCatalog, getApiStats } from './api';
import type { Entry } from './content';
import { SITE } from './site';

const NUMBER = /\{\{([\w.]+)\}\}/g;
const GUIDE = /\{\{guide:([\w-]+)\}\}/g;

// JSON on one line, with the spaces a person would write: ["Games", "Web"].
function inline(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([key, inside]) => `"${key}": ${inline(inside)}`).join(', ')} }`;
  return JSON.stringify(value);
}

export async function withLiveNumbers(entry: Entry): Promise<Entry> {
  if (!/^docs(\/|$)/.test(entry.id) || !entry.body.includes('{{')) return entry;
  const stats = await getApiStats(SITE);
  const { guides } = await getApiCatalog(SITE);
  const withNumbers = entry.body.replace(NUMBER, (written, name: string) => {
    const [key, inside] = name.split('.');
    const found = stats[key as keyof typeof stats];
    // A kind nobody has right now, like "upcoming" programs, isn't in the file at all. That is a 0, not a mistake.
    const value = inside && typeof found === 'object' ? (found[inside] ?? 0) : found;
    if (typeof value !== 'number' && typeof value !== 'string') throw new Error(`${entry.filePath}: ${written} is not in /api/v1/stats.json`);
    return String(value);
  });
  const body = withNumbers.replace(GUIDE, (written, name: string) => {
    const guide = guides.find((g) => g.slug === `guides/${name}`);
    if (!guide) throw new Error(`${entry.filePath}: ${written} is not in /api/v1/guides.json`);
    const fields = Object.entries(guide).map(([key, value]) => `  "${key}": ${inline(value)}`);
    return `{\n${fields.join(',\n')}\n}`;
  });
  return { ...entry, body };
}
