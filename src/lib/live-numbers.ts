// Numbers in the docs that stay right by themselves. A docs page writes {{guideCount}}, and the build puts in the number
// that /api/v1/stats.json gives. Any name from that file works, with a dot for the ones inside: {{byDifficulty.beginner}}.
// {{guide:atari-breakout}} puts in everything the API gives for that guide, one field to a line. {{program:sprig}} and
// {{topic:cad}} do the same, with only the first two guides of the list, and {{search:atari-breakout}} gives its search entry.
// A field on its own works too: {{topic:web.guideCount}}. {{size:guides}} gives the size of /api/v1/guides.json.
// The docs always do this. A guide only does it with `live_numbers: true`, because guides teach languages where {{ }} means something else.
import { getApiCatalog, getApiSearchIndex, getApiStats } from './api';
import type { Entry } from './content';
import { SITE } from './site';

const NUMBER = /\{\{([\w.]+)\}\}/g;
const SIZE = /\{\{size:([\w-]+)\}\}/g;
const RECORD = /\{\{(guide|program|topic|search):([\w-]+)(?:\.(\w+))?\}\}/g;

// JSON on one line, with the spaces a person would write: ["Games", "Web"].
function inline(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([key, inside]) => `"${key}": ${inline(inside)}`).join(', ')} }`;
  return JSON.stringify(value);
}

// The size of a file in /api/v1/, which the API writes with two spaces of indentation.
async function sizeOf(name: string) {
  const catalog = await getApiCatalog(SITE);
  const { apiVersion, generatedAt } = catalog;
  const list = (key: 'guides' | 'programs' | 'topics') => ({ apiVersion, generatedAt, count: catalog[key].length, [key]: catalog[key] });
  const files: Record<string, object> = {
    catalog, guides: list('guides'), programs: list('programs'), topics: list('topics'),
    stats: await getApiStats(SITE), 'search-index': await getApiSearchIndex(SITE),
  };
  if (!files[name]) return;
  const bytes = Buffer.byteLength(JSON.stringify(files[name], null, 2));
  return bytes < 1000 ? `${bytes} bytes` : `${Math.round(bytes / 1000)} KB`;
}

export async function withLiveNumbers(entry: Entry): Promise<Entry> {
  const live = /^docs(\/|$)/.test(entry.id) || entry.data.live_numbers;
  if (!live || !entry.body.includes('{{')) return entry;
  const stats = await getApiStats(SITE);
  const { guides, programs, topics } = await getApiCatalog(SITE);
  const records = { guide: guides, program: programs, topic: topics, search: (await getApiSearchIndex(SITE)).guides };
  let sized = entry.body;
  for (const [written, name] of entry.body.matchAll(SIZE)) {
    const size = await sizeOf(name);
    if (!size) throw new Error(`${entry.filePath}: ${written} is not in /api/v1/`);
    sized = sized.replace(written, size);
  }
  const withNumbers = sized.replace(NUMBER, (written, name: string) => {
    const [key, inside] = name.split('.');
    const found = stats[key as keyof typeof stats];
    // A kind nobody has right now, like "upcoming" programs, isn't in the file at all. That is a 0, not a mistake.
    const value = inside && typeof found === 'object' ? (found[inside] ?? 0) : found;
    if (typeof value !== 'number' && typeof value !== 'string') throw new Error(`${entry.filePath}: ${written} is not in /api/v1/stats.json`);
    return String(value);
  });
  const body = withNumbers.replace(RECORD, (written, kind: keyof typeof records, name: string, field?: string) => {
    const slug = kind === 'guide' || kind === 'search' ? `guides/${name}` : name;
    const record = [...records[kind]].find((r) => r.slug === slug);
    const fields = Object.entries(record ?? {});
    const one = fields.find(([key]) => key === field)?.[1];
    if (typeof one === 'string' || typeof one === 'number') return String(one);
    if (!record || field) throw new Error(`${entry.filePath}: ${written} is not in the API`);
    const lines = fields.map(([key, value]) => `  "${key}": ${inline(key === 'guideSlugs' && Array.isArray(value) && value.length > 2 ? [...value.slice(0, 2), '...'] : value)}`);
    return `{\n${lines.join(',\n')}\n}`;
  });
  return { ...entry, body };
}
