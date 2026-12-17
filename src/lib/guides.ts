import { getCollection } from 'astro:content';

export type GuideCard = {
  slug: string;
  title: string;
  description: string;
  type: string;
  author?: string;
  ysws?: string;
  yswsName?: string;
  topics: string[];
  languages: string[];
  difficulty?: string;
  time?: string;
  minutes: number;
  lastChecked?: string;
  outdated: boolean;
  thumbnail?: string;
  href?: string; // set for type: link, opens the linked site
};

const YEAR = 365 * 24 * 60 * 60 * 1000;

// "45 minutes", "2 hours", "2-3 hours", "1 hour 30 minutes", "1h30m", "half an hour" -> minutes, for sorting.
// A range counts as its lower end.
export function toMinutes(time?: string) {
  if (!time) return 9999;
  const t = time.toLowerCase().replace(/half an hour/g, '30 minutes').replace(/\ban hour\b/g, '1 hour');
  let total = 0;
  let found = false;
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:-|to)\s*\d+(?:\.\d+)?)?\s*(hours?|hrs?|h|minutes?|mins?|m)(?![a-z])/g)) {
    found = true;
    total += m[2].startsWith('h') ? parseFloat(m[1]) * 60 : parseFloat(m[1]);
  }
  if (found) return total;
  const n = parseFloat(t);
  return Number.isNaN(n) ? 9999 : n * 60; // a bare number means hours
}

const isWebUrl = (u?: string) => !!u && /^https?:\/\//.test(u);
// A picture is a web address, or a file in public/ written as /path (like the sample pictures).
const isPicture = (u?: string) => isWebUrl(u) || (!!u && /^\/[^/]/.test(u));

export async function getGuides(): Promise<GuideCard[]> {
  const docs = await getCollection('docs');
  const programs = new Map(
    docs.filter((d) => d.id.startsWith('ysws/')).map((d) => [d.id.replace('ysws/', ''), d.data.title]),
  );
  const guides = docs.filter((d) => d.id.startsWith('guides/'));

  // Rules every guide must follow. Breaking one fails the build with a list of what to fix.
  const problems: string[] = [];
  for (const d of guides) {
    const where = d.filePath ?? `src/content/docs/${d.id}`;
    const g = d.data;
    if (g.ysws && !programs.has(g.ysws))
      problems.push(`${where}: ysws "${g.ysws}" is not a program. Use one of: ${[...programs.keys()].join(', ')}`);
    if (g.type === 'link') {
      if (!g.url) problems.push(`${where}: a guide with type: link needs a url`);
      else if (!isWebUrl(g.url)) problems.push(`${where}: url must start with https:// or http://`);
      continue;
    }
    if (!g.difficulty) problems.push(`${where}: add difficulty (beginner, intermediate or advanced)`);
    if (!g.time) problems.push(`${where}: add time, like "2 hours"`);
    if (!g.topics.length) problems.push(`${where}: add at least one topic, like topics: [Hardware]`);
  }
  if (problems.length) throw new Error(`Some guides need fixing:\n  ${problems.join('\n  ')}`);

  // "hardware" and "Hardware" are one topic: keep the first spelling seen.
  // Topics and languages keep separate spellings, so one list can't rename the other.
  const tidier = () => {
    const spelling = new Map<string, string>();
    return (xs: string[]) => [
      ...new Set(
        xs.map((x) => {
          const k = x.trim().toLowerCase();
          if (!spelling.has(k)) spelling.set(k, x.trim());
          return spelling.get(k)!;
        }),
      ),
    ];
  };
  const tidyTopic = tidier();
  const tidyLanguage = tidier();

  return guides
    .map((d) => ({
      slug: d.id,
      title: d.data.title,
      description: d.data.description ?? '',
      type: d.data.type ?? 'guide',
      author: d.data.author,
      ysws: d.data.ysws,
      yswsName: d.data.ysws ? programs.get(d.data.ysws) ?? d.data.ysws : undefined,
      topics: tidyTopic(d.data.topics),
      languages: tidyLanguage(d.data.languages),
      difficulty: d.data.difficulty,
      time: d.data.time,
      minutes: toMinutes(d.data.time),
      lastChecked: d.data.last_checked?.toISOString().slice(0, 10),
      outdated: d.data.last_checked ? Date.now() - d.data.last_checked.getTime() > YEAR : true,
      // A ./relative thumbnail only works after the upload script swaps in its CDN link.
      thumbnail: isPicture(d.data.thumbnail) ? d.data.thumbnail : undefined,
      href: d.data.type === 'link' && isWebUrl(d.data.url) ? d.data.url : undefined,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}
