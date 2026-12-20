// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';
import { readdirSync, readFileSync } from 'node:fs';
import { topicSections } from './src/lib/sections.ts';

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
// Topics and their sections (languages or categories) come from src/lib/sections.ts, which the home page's
// filters and each guide's breadcrumb use too, so a guide sits in the same place everywhere.
/** @param {string} [raw] */
const languageList = (raw = '') => raw.replace(/^\[|\]$/g, '').split(',').map((l) => l.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
/** @param {{ slug: string, ysws?: string }} g */
const guideItem = (g) => ({ slug: g.slug, attrs: g.ysws && programOf[g.ysws] ? { ...iconAttrs(programOf[g.ysws]), 'data-program': g.ysws, title: `A ${programOf[g.ysws].title} guide` } : {} });
// A section with more guides than SHOW_MORE_AT shows its first few and a red link to the rest on the home page.
const SHOW_MORE_AT = 9;
const SHOW_FIRST = 8;
/** @param {string} topic @param {string} section @param {string} label */
const sectionLink = (topic, section, label) => ({
  label,
  link: `/?topic=${encodeURIComponent(topic)}&section=${encodeURIComponent(section)}#guides`,
  attrs: { class: 'show-more' },
});
/** @param {{ label: string, kind: string, pages: { slug: string, ysws?: string }[] }} s @param {string} topic */
const sectionGroup = (s, topic) => {
  const items = s.pages.map(guideItem);
  // The same language can sit under several topics (JavaScript under Web and Games, Python under Terminal and Games),
  // so a language section carries its topic as a small grey tag (styled in src/styles/hackclub.css). Flat on
  // purpose: a language already is the section, so its guides sit directly under it (no third level).
  if (s.kind === 'language') return { label: s.label, badge: { text: topic, variant: /** @type {const} */ ('default'), class: 'topic-tag' }, collapsed: true, items };
  // A long category shows its first guides, then a red link that opens the home page filtered to the rest.
  // Lowercase the first word only when it is a normal word, so "PCB design" and "CSS" keep their capitals.
  const rest = items.length - SHOW_FIRST;
  const more = s.kind === 'rest' ? `More guides in ${topic} (${rest}) →` : `More ${s.label.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())} guides (${rest}) →`;
  return { label: s.label, collapsed: true, items: items.length > SHOW_MORE_AT ? [...items.slice(0, SHOW_FIRST), sectionLink(topic, s.label, more)] : items };
};

const { topics: sectioned, github } = topicSections(guides.map((g) => ({ ...g, languages: languageList(g.languages) })));
const githubItems = github.map(guideItem);
// Topics in the same order as the tabs on the home page (src/lib/topics.ts), folded until you open one.
// The topic of the page you're on opens by itself.
const topicGroups = sectioned.map((t) => ({
  label: t.topic,
  collapsed: true,
  items: t.kind === 'flat' ? t.pages.map(guideItem) : t.sections.map((s) => sectionGroup(s, t.topic)),
}));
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
    '/guides/stardance-software-in-stardance-101': '/ysws/stardance/',
    ...Object.fromEntries(
      ['bad-ui', 'bot', 'chatterbox', 'demoscene', 'emulator', 'fractal', 'gift', 'growth', 'homepage', 'instrument', 'journal', 'language', 'lightweight', 'low-level', 'quiz', 'retro', 'rhythm', 'shader', 'snowfall', 'ssh', 'toolbox', 'userscript', 'visualizer', 'wallpaper', 'weird-storage'].map((n) => [`/guides/the-${n}-card`, '/ysws/crescent/']),
    ),
    '/guides/hosting': '/guides/guide-to-web-dev-05-deploying-a-site',
    ...Object.fromEntries(
      ['faq', 'getting-started', 'rules', 'shipping-submitting', 'the-shop', 'what-counts-as-a-science-project'].map((n) => [`/guides/cubed-${n}`, '/ysws/cubed/']),
    ),
    '/guides/orpheus': '/orpheus/',
    '/guides/pixl-250-html': '/guides/guide-to-web-dev-01-html-basics',
    '/guides/flask-quote-generator': '/guides/quotes-generator',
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
