import { getCollection, type CollectionEntry } from 'astro:content';

export type Program = {
  slug: string;
  name: string;
  description: string;
  status: 'running' | 'ended' | 'upcoming';
  site?: string;
  icon?: string;
  logo?: string;
  color: string;
  guides: number;
};

// A program without its own colour still gets a plate, from Hack Club's palette, picked by name.
const plates = ['#1f2d3d', '#8492a6', '#ec3750', '#338eda', '#a633d6', '#33d6a6'];
const plateFor = (slug: string) => plates[[...slug].reduce((n, c) => n + c.charCodeAt(0), 0) % plates.length];

export function toProgram(d: CollectionEntry<'docs'>, guides = 0): Program {
  const p = d.data.program;
  return {
    slug: d.id.replace('ysws/', ''),
    name: d.data.title,
    description: d.data.description ?? '',
    status: p?.status ?? 'ended',
    site: p?.site,
    icon: p?.icon,
    logo: p?.logo,
    color: p?.color ?? plateFor(d.id),
    guides,
  };
}

export async function getPrograms(): Promise<Program[]> {
  const docs = await getCollection('docs');
  const count = (slug: string) => docs.filter((d) => d.id.startsWith('guides/') && d.data.ysws === slug).length;
  return docs
    .filter((d) => d.id.startsWith('ysws/'))
    .map((d) => toProgram(d, count(d.id.replace('ysws/', ''))))
    .sort((a, b) => Number(b.status === 'running') - Number(a.status === 'running') || a.name.localeCompare(b.name));
}

// Everyone who wrote a guide: authors, or the older single author line.
export function authorsOf(d: CollectionEntry<'docs'>['data']) {
  if (d.authors?.length) return d.authors;
  return [{ name: d.author ?? 'Hack Club', github: !d.author || d.author === 'Hack Club' ? 'hackclub' : undefined }];
}

export type GuideCard = {
  slug: string;
  title: string;
  description: string;
  type: string;
  author?: string;
  ysws?: string;
  yswsName?: string;
  program?: Pick<Program, 'slug' | 'name' | 'icon' | 'logo' | 'color'>;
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

const badgeOf = (p?: Program) => (p ? { slug: p.slug, name: p.name, icon: p.icon, logo: p.logo, color: p.color } : undefined);

export async function getGuides(): Promise<GuideCard[]> {
  const docs = await getCollection('docs');
  const programs = new Map(
    docs.filter((d) => d.id.startsWith('ysws/')).map((d) => [d.id.replace('ysws/', ''), toProgram(d)]),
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
      author: authorsOf(d.data).map((a) => a.name).join(' and '),
      ysws: d.data.ysws,
      yswsName: d.data.ysws ? programs.get(d.data.ysws)?.name ?? d.data.ysws : undefined,
      program: badgeOf(programs.get(d.data.ysws ?? '')),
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
