// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';
import { readdirSync, readFileSync } from 'node:fs';
import { sortTopics } from './src/lib/topics.ts';

// The sidebar is built from each page's front matter, so a new guide shows up under its
// topic (and a new program under its status) without editing this file.
/** @typedef {{ slug: string, title: string, topic: string, languages?: string, level?: string, status?: string, icon?: string, color?: string, ysws?: string }} Page */
/** @param {string} dir @returns {Page[]} */
const front = (dir) =>
  readdirSync(new URL(`./src/content/docs/${dir}/`, import.meta.url))
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const text = readFileSync(new URL(`./src/content/docs/${dir}/${f}`, import.meta.url), 'utf8');
      // Normalise Windows line endings so a CRLF checkout builds the same sidebar.
      const head = text.replace(/\r\n?/g, '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      /** @param {string} k */
      const field = (k) => head.match(new RegExp(`^\\s*${k}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^['"]|['"]$/g, '');
      return { slug: `${dir}/${f.replace(/\.mdx?$/, '')}`, title: field('title') ?? f, topic: field('topics')?.replace(/^\[|\].*$/g, '').split(',')[0].replace(/^-\s*/, '').trim() || 'More', languages: field('languages'), level: field('difficulty'), status: field('status'), icon: field('icon'), color: field('color'), ysws: field('ysws') };
    });
/** @param {Page} a @param {Page} b */
const byName = (a, b) => a.title.localeCompare(b.title);

// A program's icon shows next to its name, and next to every guide made for it.
/** @param {Page} [p] */
const iconAttrs = (p) =>
  p?.icon && /^(https:\/\/|\/[^/])/.test(p.icon)
    ? { 'data-icon': '', style: `--icon: url("${p.icon}"); --plate: ${/^#[0-9a-f]{3,8}$/i.test(p.color ?? '') ? p.color : 'transparent'}` }
    : {};

const ysws = front('ysws');
const programOf = Object.fromEntries(ysws.map((p) => [p.slug.replace('ysws/', ''), p]));
const guides = front('guides');
// Easiest first inside a topic, so the first guide under each topic is the one to start with.
const levels = ['beginner', 'intermediate', 'advanced'];
/** @param {Page} g */
const levelRank = (g) => (levels.includes(g.level ?? '') ? levels.indexOf(g.level ?? '') : levels.length);
// A big topic (Web has over a hundred guides) is split into sub-groups by the guide's main language,
// so no single list runs on. A small topic stays one flat list. Two levels at most: topic, then language.
const SPLIT_AT = 12; // a topic with more guides than this gets language sub-groups
const MIN_LANGUAGE = 4; // a language with fewer guides than this goes under "Other"
/** @param {string} [raw] */
const languageList = (raw = '') => raw.replace(/^\[|\]$/g, '').split(',').map((l) => l.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
/** @param {string} l */
const normaliseLanguage = (l) => (/^(js|javascript)$/i.test(l) ? 'JavaScript' : /^(ts|typescript)$/i.test(l) ? 'TypeScript' : l);
// The main language is the first one that is not HTML or CSS, since most web guides list HTML first.
/** @param {Page} g */
const mainLanguage = (g) => {
  const langs = languageList(g.languages).map(normaliseLanguage);
  const main = langs.find((l) => !/^(html|css)$/i.test(l));
  return main ?? (langs.length ? 'HTML & CSS' : 'Other');
};
/** @param {Page} g */
const guideItem = (g) => ({ slug: g.slug, attrs: g.ysws && programOf[g.ysws] ? { ...iconAttrs(programOf[g.ysws]), 'data-program': g.ysws, title: `A ${programOf[g.ysws].title} guide` } : {} });
/** @param {Page[]} list */
const groupByLanguage = (list) => {
  /** @type {Record<string, Page[]>} */
  const byLang = {};
  for (const g of list) (byLang[mainLanguage(g)] ??= []).push(g);
  const big = Object.keys(byLang).filter((l) => l !== 'Other' && byLang[l].length >= MIN_LANGUAGE).sort((a, b) => byLang[b].length - byLang[a].length || a.localeCompare(b));
  const rest = Object.keys(byLang).filter((l) => !big.includes(l)).flatMap((l) => byLang[l]);
  const groups = big.map((label) => ({ label, collapsed: true, items: byLang[label].map(guideItem) }));
  if (rest.length) groups.push({ label: 'Other', collapsed: true, items: rest.map(guideItem) });
  return groups;
};
// Topics in the same order as the tabs on the home page (src/lib/topics.ts), folded until you open one.
// The topic of the page you're on opens by itself.
const topicGroups = sortTopics([...new Set(guides.map((g) => g.topic))]).map((topic) => {
  const inTopic = guides
    .filter((g) => g.topic === topic)
    .sort((a, b) => levelRank(a) - levelRank(b) || byName(a, b));
  return {
    label: topic,
    collapsed: true,
    items: inTopic.length > SPLIT_AT ? groupByLanguage(inTopic) : inTopic.map(guideItem),
  };
});
const programs = ysws
  .sort((a, b) => (a.status === 'running' ? 0 : 1) - (b.status === 'running' ? 0 : 1) || byName(a, b))
  .map((p) => ({
    slug: p.slug,
    attrs: { ...iconAttrs(p), 'data-status': p.status ?? 'ended', title: { running: 'Running now', upcoming: 'Coming soon' }[p.status] ?? 'Ended' },
  }));

// No domain yet: set SITE_URL in the hosting provider (Vercel or GitHub Pages).
// When HQ points guides.hackclub.com here, only this line changes.
const site = process.env.SITE_URL ?? 'https://hackclub-guides.vercel.app';

export default defineConfig({
  site,
  integrations: [
    starlight({
      title: 'Hack Club Guides',
      description: 'Every Hack Club guide, workshop, jam and YSWS guide in one place.',
      favicon: '/favicon.svg',
      // No Previous/Next links: they follow sidebar order, and guides end with "What to build next" instead.
      pagination: false,
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/fazin-ahamed/hackclub-guides' },
        { icon: 'slack', label: 'Hack Club Slack', href: 'https://hackclub.com/slack' },
      ],
      // Put back a folded sidebar before the page paints (the button is in src/overrides/Header.astro).
      head: [
        {
          tag: 'script',
          content:
            "try{if(localStorage.getItem('guides:sidebar')==='hidden')document.documentElement.dataset.sidebar='hidden'}catch(e){}",
        },
      ],
      editLink: { baseUrl: 'https://github.com/fazin-ahamed/hackclub-guides/edit/main/' },
      lastUpdated: true,
      customCss: [
        '@hackclub/css-base/fonts.css',
        '@hackclub/tokens/tokens.css',
        './src/styles/hackclub.css',
      ],
      components: {
        Header: './src/overrides/Header.astro',
        Sidebar: './src/overrides/Sidebar.astro',
        PageTitle: './src/overrides/PageTitle.astro',
        SiteTitle: './src/overrides/SiteTitle.astro',
        MarkdownContent: './src/overrides/MarkdownContent.astro',
      },
      // Browse first (everything, then by topic, then by program), and writing a guide last.
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'All guides', link: '/' },
            { label: 'Beginner guides', link: '/?level=beginner&sort=short' },
          ],
        },
        { label: 'Topics', items: topicGroups },
        { label: 'YSWS programs', items: programs },
        { label: 'Help out', items: [{ label: 'Write a guide', slug: 'contribute' }] },
      ],
    }),
    svelte(),
  ],
});
