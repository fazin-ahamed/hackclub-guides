// The three guides at the top of the home page, "Never built anything? Start here". They come from the maintainers' list
// of high quality guides (docs/high-quality-guides.md), only the beginner ones, and change every four hours.
//
// The page is made once, at build time, so it carries every set of three, and the reader's clock picks the one to show
// (src/components/library/GuideLibrary.tsx).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getGuides, type GuideCard } from './guides';
import { sortTopics } from './topics';

const LIST = 'docs/high-quality-guides.md';
const PER_SET = 3;

/** The guides linked in the list's first table, on any address of this site. The second table is for guides that still need a test. */
const highQuality = () =>
  new Set(
    readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), LIST), 'utf8')
      .split(/^## /m)[0]
      .match(/(?<=\]\(https:\/\/(?:guides\.dino\.icu|workshops\.hackclub\.com)\/)guides\/[\w-]+/g),
  );

/** Sets of three. Each guide has its turn before the first set comes back. A guide that isn't on the site any more is skipped. */
export async function getStarters(): Promise<GuideCard[][]> {
  const good = highQuality();
  const guides = (await getGuides()).filter((g) => good.has(g.slug) && g.difficulty === 'beginner' && !g.href);
  if (guides.length < PER_SET)
    throw new Error(`${LIST}: the home page needs at least ${PER_SET} beginner guides from this list, and found ${guides.length}`);
  // Sorted by topic and then dealt out like cards, so a set rarely has three guides about the same thing.
  const topics = sortTopics([...new Set(guides.map((g) => g.sectionTopic))]);
  const sorted = topics.flatMap((t) => guides.filter((g) => g.sectionTopic === t));
  const sets = Math.ceil(sorted.length / PER_SET);
  return Array.from({ length: sets }, (_, i) =>
    // The last sets can run past the end. They borrow from the start.
    Array.from({ length: PER_SET }, (_, n) => sorted[(i + n * sets) % sorted.length]),
  );
}
