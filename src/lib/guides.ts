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
};

const YEAR = 365 * 24 * 60 * 60 * 1000;

// "45 minutes", "2 hours", "2-3 hours" -> minutes, for sorting
function toMinutes(time?: string) {
  if (!time) return 9999;
  const n = parseFloat(time);
  if (Number.isNaN(n)) return 9999;
  return /min/i.test(time) ? n : n * 60;
}

export async function getGuides(): Promise<GuideCard[]> {
  const docs = await getCollection('docs');
  const programs = new Map(
    docs.filter((d) => d.id.startsWith('ysws/')).map((d) => [d.id.replace('ysws/', ''), d.data.title]),
  );
  return docs
    .filter((d) => d.id.startsWith('guides/'))
    .map((d) => ({
      slug: d.id,
      title: d.data.title,
      description: d.data.description ?? '',
      type: d.data.type ?? 'guide',
      author: d.data.author,
      ysws: d.data.ysws,
      yswsName: d.data.ysws ? programs.get(d.data.ysws) ?? d.data.ysws : undefined,
      topics: d.data.topics,
      languages: d.data.languages,
      difficulty: d.data.difficulty,
      time: d.data.time,
      minutes: toMinutes(d.data.time),
      lastChecked: d.data.last_checked?.toISOString().slice(0, 10),
      outdated: d.data.last_checked ? Date.now() - d.data.last_checked.getTime() > YEAR : true,
      thumbnail: d.data.thumbnail,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}
