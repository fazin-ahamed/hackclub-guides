// Adds to the head of every page made from src/content/docs:
//   - a share picture, so a link pasted into Slack, Discord, WhatsApp or a social site shows the page's title
//     on a card (the picture comes from src/pages/og/)
//   - structured data (JSON-LD), which search engines use to understand what a page is: a guide is a piece of
//     learning material with a level and a time, the home page is a site you can search
//   - links to the same page as Markdown and, for a guide, as JSON, for programs that read the site
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getCollection } from 'astro:content';
import { ogSlug } from './lib/og';
import { authorsOf, toMinutes } from './lib/guides';

let ids: Set<string> | undefined;

/** A JSON-LD script. "<" is escaped so a title can never close the tag early. */
const ld = (data: unknown) => ({
  tag: 'script' as const,
  attrs: { type: 'application/ld+json' },
  content: JSON.stringify(data).replace(/</g, '\\u003c'),
});

export const onRequest = defineRouteMiddleware(async (context) => {
  ids ??= new Set((await getCollection('docs')).map((d) => d.id));
  const route = context.locals.starlightRoute;
  const { id, data } = route.entry;
  if (!ids.has(id) && !(id === '' && ids.has('index'))) return; // pages like /hackclub and the 404 draw themselves and have no picture
  const site = context.site ?? context.url;
  const pageUrl = new URL(id === 'index' || id === '' ? '/' : `/${id}/`, site).href;
  const image = new URL(`/og/${ogSlug(id)}.jpg`, context.site ?? context.url).href;
  const alt = `${data.title}, on Hack Club Guides`;
  route.head.push(
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { property: 'og:image:type', content: 'image/jpeg' } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: alt } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
    { tag: 'meta', attrs: { name: 'twitter:image:alt', content: alt } },
    { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: new URL(`/${id}.md`, site).href } },
  );

  if (id === 'index' || id === '') {
    route.head.push(
      { tag: 'meta', attrs: { name: 'keywords', content: 'Hack Club, hackclub, Hack Club guides, YSWS, You Ship We Ship, workshops, jams, coding guides for teens' } },
      ld({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Hack Club Guides',
        url: pageUrl,
        description: data.description,
        about: 'Hack Club',
        inLanguage: 'en',
        potentialAction: { '@type': 'SearchAction', target: `${pageUrl}?q={search_term_string}#guides`, 'query-input': 'required name=search_term_string' },
      }),
    );
    return;
  }

  if (id.startsWith('guides/') && data.type !== 'link') {
    const slug = id.replace(/^guides\//, '');
    const minutes = toMinutes(data.time);
    const topics = data.topics ?? [];
    route.head.push(
      { tag: 'link', attrs: { rel: 'alternate', type: 'application/json', href: new URL(`/api/v1/guides/${slug}.json`, site).href } },
      { tag: 'meta', attrs: { name: 'keywords', content: ['Hack Club', ...(data.ysws ? [data.ysws] : []), ...topics, ...(data.languages ?? []), ...(data.tags ?? [])].join(', ') } },
      ld({
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: data.title,
        headline: data.title,
        description: data.description,
        url: pageUrl,
        image,
        inLanguage: 'en',
        learningResourceType: 'Guide',
        isAccessibleForFree: true,
        keywords: [...topics, ...(data.languages ?? []), ...(data.tags ?? [])].join(', '),
        ...(data.difficulty ? { educationalLevel: data.difficulty } : {}),
        ...(minutes < 9999 ? { timeRequired: `PT${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)}H` : ''}${minutes % 60 ? `${minutes % 60}M` : ''}` } : {}),
        ...(data.last_checked ? { dateModified: data.last_checked.toISOString().slice(0, 10) } : {}),
        ...(data.license ? { license: data.license } : {}),
        author: authorsOf(data).map(({ name, github }) => ({ '@type': 'Person', name, ...(github ? { url: `https://github.com/${github}` } : {}) })),
        isPartOf: { '@type': 'WebSite', name: 'Hack Club Guides', url: new URL('/', site).href },
        about: ['Hack Club', ...topics],
      }),
      ld({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Hack Club Guides', item: new URL('/', site).href },
          ...(topics[0] ? [{ '@type': 'ListItem', position: 2, name: topics[0], item: new URL(`/?topic=${encodeURIComponent(topics[0])}#guides`, site).href }] : []),
          { '@type': 'ListItem', position: topics[0] ? 3 : 2, name: data.title, item: pageUrl },
        ],
      }),
    );
  }

  if (id.startsWith('ysws/')) {
    route.head.push(
      { tag: 'meta', attrs: { name: 'keywords', content: ['Hack Club', 'YSWS', 'You Ship We Ship', data.title].join(', ') } },
      ld({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `${data.title}: guides`,
        description: data.description,
        url: pageUrl,
        about: { '@type': 'Thing', name: `${data.title} (a Hack Club YSWS program)` },
        isPartOf: { '@type': 'WebSite', name: 'Hack Club Guides', url: new URL('/', site).href },
      }),
    );
  }
});
