// Where each guide sits: its topic, then the section inside that topic (a language like "Python", or a
// category like "PCB design"). The sidebar (astro.config.mjs), the home page's filters
// (src/components/GuideLibrary.svelte) and the breadcrumb on each guide all use this one file, so a guide is
// in the same place everywhere.
//
// A big topic (Web has over a hundred guides) is split into sections so no list runs on. Topics with
// categoriesOnly in src/lib/categories.ts always use their named guide categories; the others split by the
// guide's main language once the list is big enough, and fall back to categories when no language is big enough.
import { setFor } from './categories';
import { sortTopics } from './topics';

export const SPLIT_AT = 12; // a topic with more guides than this gets sections
export const MIN_LANGUAGE = 4; // a language with fewer guides than this goes under "Other"
export const CATEGORY_AT = 15; // a list with more guides than this is split into categories
export const MIN_CATEGORY = 3; // a category with fewer guides than this folds into the rest

// Git and GitHub guides are their own group in the sidebar and their own section on the home page,
// so they are left out of their topic's other sections.
export const GITHUB_SECTION = 'Git and GitHub';
export const GITHUB_GUIDES = new Set([
  'guides/guide-to-web-dev-04-git-and-github',
  'guides/a-guide-to-git-commits',
  'guides/making-your-first-commit',
  'guides/learn-to-make-pull-requests',
  'guides/codespaces',
  'guides/write-a-readme',
  'guides/stardance-github-repository',
]);

export type SectionPage = {
  slug: string;
  title: string;
  description?: string;
  /** The guide's main (first) topic. */
  topic: string;
  /** Its languages as written in the front matter. */
  languages: string[];
  level?: string;
  type?: string;
};

export type Section<P> = { label: string; kind: 'language' | 'category' | 'rest'; pages: P[] };
export type TopicSections<P> = { topic: string; pages: P[]; kind: 'flat' | 'language' | 'category'; sections: Section<P>[] };

// "js" and "javascript" are one language, so are "ts" and "typescript".
export const languageName = (l: string) => {
  const t = l.trim();
  if (/^(js|javascript)$/i.test(t)) return 'JavaScript';
  if (/^(ts|typescript)$/i.test(t)) return 'TypeScript';
  return t;
};
// The main language is the first one that is not HTML or CSS, since most web guides list HTML first.
export const mainLanguage = (languages: string[]) => {
  const langs = languages.map(languageName);
  return langs.find((l) => !/^(html|css)$/i.test(l)) ?? (langs.length ? 'HTML & CSS' : 'Other');
};

const levels = ['beginner', 'intermediate', 'advanced'];
const levelRank = (g: SectionPage) => (levels.includes(g.level ?? '') ? levels.indexOf(g.level ?? '') : levels.length);
const byName = (a: SectionPage, b: SectionPage) => a.title.localeCompare(b.title);

// Inside a big list, guides are sorted into categories by words in the title, then the description.
// null means splitting doesn't help (fewer than two real categories), so the list stays flat.
function byCategory<P extends SectionPage>(list: P[], topic: string): Section<P>[] | null {
  const { rules, order, rest: restLabel = 'More', restFirst = false, minCategory = MIN_CATEGORY, categoriesOnly = false } = setFor(topic);
  const buckets = new Map<string, P[]>(order.map((label) => [label, []]));
  for (const g of list) {
    // The title decides first; the description only when no rule matches the title
    // ("Build a USB Hub" is a PCB, even if its description mentions a keyboard).
    const hit = rules.find(([, re]) => re.test(g.title)) ?? rules.find(([, re]) => re.test(g.description ?? ''));
    if (hit) buckets.get(hit[0])?.push(g);
  }
  // Small categories join the rest unless the topic explicitly lowers its threshold to keep a required section.
  const named = order.filter((label) => (buckets.get(label)?.length ?? 0) >= minCategory);
  // A normal fallback needs two named groups; category-only topics can keep one named group beside the rest.
  if (named.length < (categoriesOnly ? 1 : 2)) return null;
  const sections: Section<P>[] = named.map((label) => ({ label, kind: 'category', pages: buckets.get(label) ?? [] }));
  const rest = list.filter((g) => !named.some((label) => buckets.get(label)?.includes(g)));
  if (rest.length) {
    const restSection: Section<P> = { label: restLabel, kind: 'rest', pages: rest };
    if (restFirst) sections.unshift(restSection);
    else sections.push(restSection);
  }
  return sections;
}

const categoriesOrFlat = <P extends SectionPage>(list: P[], topic: string): TopicSections<P>['sections'] | null =>
  list.length > CATEGORY_AT ? byCategory(list, topic) : null;

// Language sections, biggest first (ties A to Z), and "Other" always last.
function byLanguage<P extends SectionPage>(list: P[], topic: string): { kind: 'language' | 'category'; sections: Section<P>[] } | null {
  const groups = new Map<string, P[]>();
  for (const g of list) {
    const l = mainLanguage(g.languages);
    groups.set(l, [...(groups.get(l) ?? []), g]);
  }
  const big = [...groups.keys()]
    .filter((l) => l !== 'Other' && (groups.get(l)?.length ?? 0) >= MIN_LANGUAGE)
    .sort((a, b) => (groups.get(b)?.length ?? 0) - (groups.get(a)?.length ?? 0) || a.localeCompare(b));
  // No language is big enough: a lone "Other" would only add a click, so split by category instead.
  if (!big.length) {
    const c = categoriesOrFlat(list, topic);
    return c ? { kind: 'category', sections: c } : null;
  }
  const sections: Section<P>[] = big.map((label) => ({ label, kind: 'language', pages: groups.get(label) ?? [] }));
  const rest = list.filter((g) => !big.includes(mainLanguage(g.languages)));
  if (rest.length) sections.push({ label: 'Other', kind: 'language', pages: rest });
  return { kind: 'language', sections };
}

/** Every topic, in the same order as the home page's tabs, with its sections. Git and GitHub guides come back on their own. */
export function topicSections<P extends SectionPage>(guides: P[]): { topics: TopicSections<P>[]; github: P[] } {
  const github = guides.filter((g) => GITHUB_GUIDES.has(g.slug)).sort((a, b) => levelRank(a) - levelRank(b) || byName(a, b));
  const topics = sortTopics([...new Set(guides.map((g) => g.topic))]).map((topic): TopicSections<P> => {
    // Guides you read here come before links to other sites, then easiest first.
    const pages = guides
      .filter((g) => g.topic === topic && !GITHUB_GUIDES.has(g.slug))
      .sort((a, b) => (a.type === 'link' ? 1 : 0) - (b.type === 'link' ? 1 : 0) || levelRank(a) - levelRank(b) || byName(a, b));
    if (setFor(topic).categoriesOnly) {
      const c = byCategory(pages, topic);
      return c ? { topic, pages, kind: 'category', sections: c } : { topic, pages, kind: 'flat', sections: [] };
    }
    if (pages.length <= SPLIT_AT) return { topic, pages, kind: 'flat', sections: [] };
    const l = byLanguage(pages, topic);
    return l ? { topic, pages, ...l } : { topic, pages, kind: 'flat', sections: [] };
  });
  return { topics, github };
}

/** Each guide's topic and section, by slug. A guide in a flat topic has no section. */
export function sectionIndex<P extends SectionPage>(guides: P[]) {
  const { topics, github } = topicSections(guides);
  const index = new Map<string, { topic: string; section?: string }>();
  for (const t of topics) {
    for (const g of t.pages) index.set(g.slug, { topic: t.topic });
    for (const s of t.sections) for (const g of s.pages) index.set(g.slug, { topic: t.topic, section: s.label });
  }
  for (const g of github) index.set(g.slug, { topic: g.topic, section: GITHUB_SECTION });
  return index;
}
