// The guides as the home page's list and the header's search need them. Every visitor's browser reads this, so it
// holds only what a card or a filter uses. The server puts it at /library.json (src/app/library.json/route.ts); a page
// carries just the cards it shows, and the browser fetches the rest once, when a filter or the search needs it.
import type { GuideCard, Program, SectionList } from './guides';

export type Card = Pick<GuideCard, 'slug' | 'title' | 'description' | 'topics' | 'sectionTopic' | 'language' | 'languages' | 'tags' | 'minutes' | 'cover'> &
  Partial<Pick<GuideCard, 'section' | 'order' | 'difficulty' | 'time' | 'lastChecked' | 'href' | 'ysws'>> & { drawn?: true };
export type CardProgram = Pick<Program, 'slug' | 'name' | 'status' | 'color' | 'guides'> & { icon?: string };
export type Library = { guides: Card[]; programs: CardProgram[]; sections: Record<string, SectionList> };

export const toCard = (g: GuideCard): Card => ({
  slug: g.slug, title: g.title, description: g.description, topics: g.topics, sectionTopic: g.sectionTopic, language: g.language,
  languages: g.languages, tags: g.tags, minutes: g.minutes, cover: g.cover, section: g.section, order: g.order, difficulty: g.difficulty,
  time: g.time, lastChecked: g.lastChecked, href: g.href, ysws: g.ysws, ...(g.thumbnail ? {} : { drawn: true as const }),
});
export const toCardProgram = ({ slug, name, status, color, guides, icon }: Program): CardProgram => ({ slug, name, status, color, guides, icon });

let library: Promise<Library> | undefined;

/** Browser only: the whole list, fetched once. A failed try can be tried again. */
export const loadLibrary = () =>
  (library ??= fetch('/library.json')
    .then((r) => (r.ok ? (r.json() as Promise<Library>) : Promise.reject(new Error(`library.json: ${r.status}`))))
    .catch((e) => {
      library = undefined;
      throw e;
    }));

// Typed words match the same way here and in the header's search, so "See all N matching guides" lands on the same N:
// lower case, no accents, and a word matches the start of a word ("ai" finds AI, not "Mail").
const fold = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase().trim();
export const wordsOf = (s: string) => fold(s).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);

/** One letter too many, missing or wrong, or two next to each other swapped. In a word under five letters only a swap counts: "wifi" isn't "wiki". */
function oneTypo(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (s: string, from: number) => s.slice(from);
  if (a[i] !== undefined && a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, i + 2) === rest(b, i + 2)) return true;
  return a.length > 4 && (rest(a, i + 1) === rest(b, i + 1) || rest(a, i + 1) === rest(b, i) || rest(a, i) === rest(b, i + 1));
}

/**
 * What each typed word may stand for. That's the word itself when a guide has it. When no guide does ("bto"), it's the
 * words that are one typo away ("bot"), or their beginnings, for a word you haven't finished typing.
 */
export function spell(typed: string[], known: Iterable<string>): string[][] {
  const all = [...new Set(known)];
  return typed.map((w) => {
    if (w.length < 3 || all.some((k) => k.startsWith(w))) return [w];
    const whole = all.filter((k) => oneTypo(w, k));
    if (whole.length) return whole;
    const starts = all.flatMap((k) =>
      [w.length - 1, w.length, w.length + 1].filter((n) => n < k.length).map((n) => k.slice(0, n)).filter((k) => oneTypo(w, k)));
    return starts.length ? [...new Set(starts)] : [w];
  });
}
