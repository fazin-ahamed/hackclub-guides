// Serves the share picture for every page made from src/content/docs, as /og/<page>.jpg
// (the home page is /og/index.jpg). The drawing is in src/lib/og.ts, the meta tags in src/route-data.ts.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { ogImage, ogLabel, ogSlug } from '../../lib/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs');
  return docs.map((d) => ({
    params: { slug: ogSlug(d.id) },
    props: {
      id: d.id,
      title: d.data.title,
      topic: d.id.startsWith('guides/') ? (d.data.topics?.[0] ?? '') : '',
      label: ogLabel(d.id, d.data.topics),
      thumbnail: d.id.startsWith('guides/') ? d.data.thumbnail : undefined,
    },
  }));
};

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await ogImage(props as Parameters<typeof ogImage>[0])), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
