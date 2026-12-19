// Adds a share picture to every page made from src/content/docs, so a link pasted into Slack, Discord,
// WhatsApp or a social site shows the page's title on a card (the picture comes from src/pages/og/).
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getCollection } from 'astro:content';
import { ogSlug } from './lib/og';

let ids: Set<string> | undefined;

export const onRequest = defineRouteMiddleware(async (context) => {
  ids ??= new Set((await getCollection('docs')).map((d) => d.id));
  const route = context.locals.starlightRoute;
  const { id, data } = route.entry;
  if (!ids.has(id) && !(id === '' && ids.has('index'))) return; // pages like /hackclub and the 404 draw themselves and have no picture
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
  );
});
