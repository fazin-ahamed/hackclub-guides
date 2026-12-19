// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';
import { readdirSync, readFileSync } from 'node:fs';
import { sortTopics } from './src/lib/topics.ts';
import { setFor } from './src/lib/categories.ts';

// The sidebar is built from each page's front matter, so a new guide shows up under its
// topic (and a new program under its status) without editing this file.
/** @typedef {{ slug: string, title: string, topic: string, description?: string, languages?: string, level?: string, status?: string, icon?: string, color?: string, ysws?: string, type?: string }} Page */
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
      return { slug: `${dir}/${f.replace(/\.mdx?$/, '')}`, title: field('title') ?? f, topic: field('topics')?.replace(/^\[|\].*$/g, '').split(',')[0].replace(/^-\s*/, '').trim().replace(/^["']|["']$/g, '') || 'More', languages: field('languages'), description: field('description'), level: field('difficulty'), status: field('status'), icon: field('icon'), color: field('color'), ysws: field('ysws'), type: field('type') };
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
// so no single list runs on. A small topic stays one flat list. A big language with more than 15 guides is split again into categories.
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
// Inside a big group, guides are sorted into categories by words in the title, then the description.
// Each topic has its own set, since "Frameworks" means nothing under Hardware and "Games" says nothing under Games.
// `rules` are tested top to bottom and the first match wins, so the narrower rules come first.
// `order` is how the categories show: where to start, then kinds of project from the most common to the most
// specialised, then a program's own cards, and "More" (the guides no rule matched) always last.
const CATEGORY_AT = 15; // a group with more guides than this is split into categories
const MIN_CATEGORY = 3; // a category with fewer guides than this folds into "More"
// The category rules live in src/lib/categories.ts, shared with the home page's category filter.
// A category with more guides than SHOW_MORE_AT shows its first few and a red link to the rest on the home page.
const SHOW_MORE_AT = 9;
const SHOW_FIRST = 8;
/** @param {string} topic @param {string} label @param {number} count */
const showMoreItem = (topic, label, count) => ({
  // Lowercase the first word only when it is a normal word, so "PCB design" and "CSS" keep their capitals.
  label: `More ${label.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())} guides (${count}) →`,
  link: `/?topic=${encodeURIComponent(topic)}&category=${encodeURIComponent(label)}#guides`,
  attrs: { class: 'show-more' },
});
/** @param {Page[]} list @param {string} topic @returns {any[]} */
const byCategory = (list, topic) => {
  const { rules, order, rest: restLabel = 'More', restFirst = false } = setFor(topic);
  /** @type {Map<string, Page[]>} */
  const buckets = new Map(order.map((label) => [label, []]));
  /** @type {Page[]} */
  const more = [];
  for (const g of list) {
    // The title decides first; the description only when no rule matches the title
    // ("Build a USB Hub" is a PCB, even if its description mentions a keyboard).
    const hit = rules.find(([, re]) => re.test(g.title)) ?? rules.find(([, re]) => re.test(g.description ?? ''));
    (hit ? buckets.get(hit[0]) : more)?.push(g);
  }
  // A category of one or two guides is an extra click for nothing: those guides go under "More".
  const named = order.filter((label) => (buckets.get(label)?.length ?? 0) >= MIN_CATEGORY);
  // Splitting only helps when it leaves at least two real categories.
  if (named.length < 2) return list.map(guideItem);
  const rest = list.filter((g) => !named.some((label) => buckets.get(label)?.includes(g)));
  const groups = named.map((label) => {
    const items = (buckets.get(label) ?? []).map(guideItem);
    // A long category shows its first guides, then a red link that opens the home page filtered to the rest.
    const shown = items.length > SHOW_MORE_AT ? [...items.slice(0, SHOW_FIRST), showMoreItem(topic, label, items.length - SHOW_FIRST)] : items;
    return { label, collapsed: true, items: shown };
  });
  // Guides that match no category: "More" by default; a topic can name its own (Hardware's are the projects to build).
  if (rest.length) {
    const restItems = rest.map(guideItem);
    const restGroup = { label: restLabel, collapsed: true, items: restItems.length > SHOW_MORE_AT ? [...restItems.slice(0, SHOW_FIRST), { label: `More guides in ${topic} (${restItems.length - SHOW_FIRST}) →`, link: `/?topic=${encodeURIComponent(topic)}#guides`, attrs: { class: 'show-more' } }] : restItems };
    if (restFirst) groups.unshift(restGroup);
    else groups.push(restGroup);
  }
  return groups;
};
/** @param {Page[]} xs @param {string} topic @returns {any[]} */
const itemsOrCategories = (xs, topic) => (xs.length > CATEGORY_AT ? byCategory(xs, topic) : xs.map(guideItem));

// Language sub-groups, biggest first (ties A to Z), and "Other" always last.
// The same language can sit under several topics (JavaScript under Web and Games, Python under Terminal and Games,
// C++ under Hardware), so each sub-group carries its topic as a small grey tag (styled in src/styles/hackclub.css).
/** @param {Page[]} list @param {string} topic @returns {any[]} */
const groupByLanguage = (list, topic) => {
  /** @type {Record<string, Page[]>} */
  const byLang = Object.create(null); // no inherited keys, so a language named "constructor" is safe
  for (const g of list) (byLang[mainLanguage(g)] ??= []).push(g);
  const big = Object.keys(byLang).filter((l) => l !== 'Other' && byLang[l].length >= MIN_LANGUAGE).sort((a, b) => byLang[b].length - byLang[a].length || a.localeCompare(b));
  // No language is big enough: a lone "Other" sub-group would only add a click, so split by category instead.
  if (!big.length) return itemsOrCategories(list, topic);
  // The rest keeps the level-then-title order that the list came in, so "Other" also starts with the easiest guide.
  const rest = list.filter((g) => !big.includes(mainLanguage(g)));
  const badge = { text: topic, variant: /** @type {const} */ ('default'), class: 'topic-tag' };
  // Flat on purpose: a language already is the sub-group, so its guides sit directly under it (no third level).
  const groups = big.map((label) => ({ label, badge, collapsed: true, items: byLang[label].map(guideItem) }));
  if (rest.length) groups.push({ label: 'Other', badge, collapsed: true, items: rest.map(guideItem) });
  return groups;
};
// Topics in the same order as the tabs on the home page (src/lib/topics.ts), folded until you open one.
// The topic of the page you're on opens by itself. Guides you read here come before links to other
// sites, then easiest first.
// GitHub has its own sidebar section (below), so these guides are left out of their topics.
const GITHUB = new Set([
  'guides/guide-to-web-dev-04-git-and-github',
  'guides/a-guide-to-git-commits',
  'guides/making-your-first-commit',
  'guides/learn-to-make-pull-requests',
  'guides/codespaces',
  'guides/write-a-readme',
]);
const githubItems = guides
  .filter((g) => GITHUB.has(g.slug))
  .sort((a, b) => levelRank(a) - levelRank(b) || byName(a, b))
  .map(guideItem);

const topicGroups = sortTopics([...new Set(guides.map((g) => g.topic))]).map((topic) => {
  const inTopic = guides
    .filter((g) => g.topic === topic && !GITHUB.has(g.slug))
    .sort((a, b) => (a.type === 'link' ? 1 : 0) - (b.type === 'link' ? 1 : 0) || levelRank(a) - levelRank(b) || byName(a, b));
  return {
    label: topic,
    collapsed: true,
    // Hardware is split by what the guide is about (projects, PCB design, ...), not by language.
    items: inTopic.length > SPLIT_AT ? (setFor(topic).categoriesOnly ? itemsOrCategories(inTopic, topic) : groupByLanguage(inTopic, topic)) : inTopic.map(guideItem),
  };
});
const sortedPrograms = ysws.sort((a, b) => (a.status === 'running' ? 0 : 1) - (b.status === 'running' ? 0 : 1) || byName(a, b));
/** @param {any} p */
const programItem = (p) => ({
  slug: p.slug,
  attrs: { ...iconAttrs(p), 'data-status': p.status ?? 'ended', title: p.status === 'running' ? 'Running now' : p.status === 'upcoming' ? 'Coming soon' : 'Ended' },
});
// Running and upcoming programs open; ended ones (most of them) sit in a folded group below.
const currentPrograms = sortedPrograms.filter((p) => p.status !== 'ended').map(programItem);
const endedPrograms = sortedPrograms.filter((p) => p.status === 'ended').map(programItem);
const programs = [
  ...(currentPrograms.length ? [{ label: 'Running and coming soon', collapsed: false, items: currentPrograms }] : []),
  ...(endedPrograms.length ? [{ label: 'Ended', collapsed: true, items: endedPrograms }] : []),
];

// The live site is guides.dino.icu (on Nest). Canonical links, og:url and the share pictures' addresses
// are built from this, so a build without SITE_URL set (like the GitHub Action) still points at the live site.
// When HQ points guides.hackclub.com here, only this line changes.
const site = process.env.SITE_URL ?? 'https://guides.dino.icu';

export default defineConfig({
  site,
  // Keep old guide URLs working after duplicate and retired pages move to their current homes.
  redirects: {
    '/contribute': '/docs/write/',
    '/guides/twisted-docs-midi': '/guides/midi-keyboard',
    '/guides/maze': '/guides/pico-8-maze',
    '/guides/stern-docs-immich': '/guides/immich',
    '/guides/stern-docs-jellyfin': '/guides/jellyfin',
    '/guides/stern-docs-minecraft-server': '/guides/minecraft-server',
    '/guides/stern-docs-navidrome': '/guides/navidrome',
    '/guides/stern-docs-pi-hole': '/guides/pi-hole',
    '/guides/stern-docs-tubearchivist': '/guides/tube-archivist',
    '/guides/sprig-getting-started-workshop': '/guides/sprig-getting-started',
    '/guides/macondo-docs-en-minecraft-modding': '/guides/minecraft-modding',
    '/guides/jolts-guides-devboard-02-usb-c': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-03-crystal': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-09-fabrication': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-index': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-05-io-headers': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-06-footprints': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-10-hand-soldering': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-04-flash': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-08-silkscreen': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-07-pcb-layout': '/guides/custom-devboard',
    '/guides/jolts-guides-devboard-01-schematic': '/guides/custom-devboard',
    '/guides/jolts-guides-flight-controller-01-planning': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-09-pcb-layout': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-10-routing': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-04-regulators': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-03-usb-charger': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-13-firmware': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-05-sensors': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-12-fabrication': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-07-mcu-schematic': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-11-finishing': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-02-lcsc-script': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-08-footprints': '/guides/flight-controller',
    '/guides/jolts-guides-flight-controller-06-stm32cubemx': '/guides/flight-controller',
    '/guides/jolts-guides-split-keyboard-01-libraries': '/guides/split-keyboard',
    '/guides/jolts-guides-split-keyboard-02-schematic': '/guides/split-keyboard',
    '/guides/jolts-guides-split-keyboard-03-footprints': '/guides/split-keyboard',
    '/guides/jolts-guides-split-keyboard-index': '/guides/split-keyboard',
    '/guides/jolts-guides-keeb-01-planning': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-index': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-05-pcb': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-06-case': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-04-footprints': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-03-schematic': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-keeb-02-kicad-setup': '/guides/mechanical-keyboard',
    '/guides/jolts-guides-tamagotchi-07-enclosure': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-05-routing': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-06-order-your-board': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-index': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-04-footprint-fixes': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-02-schematic': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-03-pcb-layout': '/guides/tamagotchi',
    '/guides/jolts-guides-tamagotchi-01-getting-started': '/guides/tamagotchi',
    '/guides/twisted-docs-flightcontroller': '/guides/flight-controller',
    '/guides/twisted-docs-split-keyboard': '/guides/split-keyboard',
    '/guides/embassy-flask': '/guides/make-a-web-app-with-flask',
    '/guides/pixl-120-first-project': '/guides/pixl-130-first-site',
    '/guides/story-game': '/guides/making-a-text-adventure-game',
    '/guides/voxel-animation': '/guides/3d-models-with-zdog',
    '/guides/wizard-orpheus': '/guides/ai-docs-using-with-vercel-ai-sdk',
    '/guides/fetch-a-hack-clubber': '/guides/learn-how-to-use-an-api',
    '/guides/discord-message-bot': '/guides/pyramid-discord-bot',
    '/guides/discord-bot-with-rust': '/guides/pyramid-discord-bot',
    '/guides/slack-pfp': '/guides/go-slack-bot',
    '/guides/json-db': '/guides/python-with-fastapi-and-uv',
    '/guides/web-chat': '/guides/kuizzy',
    '/guides/embassy-readme': '/guides/write-a-readme',
    '/guides/embassy-website': '/guides/pixl-130-first-site',
    '/guides/portfolio': '/guides/personal-website',
    '/guides/git-and-github': '/guides/guide-to-web-dev-04-git-and-github',
    '/guides/github-pages': '/guides/guide-to-web-dev-05-deploying-a-site',
  },
  integrations: [
    starlight({
      title: 'Hack Club Guides',
      description: 'Every Hack Club guide, workshop, jam and YSWS guide in one place.',
      favicon: '/favicon.png',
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
        // Coming back from a guide, its picture flies back into the card you clicked (src/styles/motion.css):
        // that card takes the cover's name before the page first paints. A page with a cover of its own skips this.
        {
          tag: 'script',
          content:
            "addEventListener('pagereveal',function(e){try{var n=window.navigation;if(!e.viewTransition||!n||!n.activation||!n.activation.from||document.querySelector('.banner .cover'))return;var t=function(u){return new URL(u,location.href).pathname.replace(/\\/$/,'')};var p=t(n.activation.from.url);var m=[].slice.call(document.querySelectorAll('a.card,a.starter')).filter(function(x){return t(x.href)===p});var k=0;try{var c=JSON.parse(sessionStorage.getItem('guides:card')||'{}');if(c.to===p&&t(c.from)===t(location.href)&&m[c.n])k=c.n}catch(z){}var a=m[k];var i=a&&a.querySelector('.pic');if(!i)return;i.style.viewTransitionName='guide-cover';var c=function(){i.style.viewTransitionName=''};e.viewTransition.finished.then(c,c)}catch(x){}})",
        },
      ],
      editLink: { baseUrl: 'https://github.com/fazin-ahamed/hackclub-guides/edit/main/' },
      lastUpdated: true,
      customCss: [
        '@hackclub/css-base/fonts.css',
        '@hackclub/tokens/tokens.css',
        './src/styles/hackclub.css',
        './src/styles/motion.css',
      ],
      // Adds each page's share picture (og:image) to its head.
      routeMiddleware: './src/route-data.ts',
      components: {
        Header: './src/overrides/Header.astro',
        Search: './src/overrides/Search.astro',
        ThemeSelect: './src/overrides/ThemeSelect.astro',
        SocialIcons: './src/overrides/SocialIcons.astro',
        Sidebar: './src/overrides/Sidebar.astro',
        PageTitle: './src/overrides/PageTitle.astro',
        SiteTitle: './src/overrides/SiteTitle.astro',
        MarkdownContent: './src/overrides/MarkdownContent.astro',
      },
      // Topics first, then GitHub and the programs, and writing a guide last. The logo goes home, and the one
      // search bar in the header offers beginner guides and every topic, so the sidebar doesn't repeat them.
      sidebar: [
        { label: 'Topics', items: topicGroups },
        { label: 'GitHub', collapsed: true, items: githubItems },
        { label: 'YSWS programs', collapsed: true, items: programs },
        // A button to the docs for guides (src/content/docs/docs/), which have their own sidebar.
        { label: 'Docs for guides', link: '/docs/', attrs: { class: 'docs-button' } },
      ],
    }),
    svelte(),
  ],
});
