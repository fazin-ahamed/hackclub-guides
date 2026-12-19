// Serves each guide's drawn cover as /covers/<guide>.svg. The drawing is in src/lib/covers.ts.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { coverSvg } from '../../lib/covers';

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs', (d) => d.id.startsWith('guides/'));
  return docs.map((d) => ({ params: { slug: d.id.slice('guides/'.length) }, props: { id: d.id, topic: d.data.topics?.[0] ?? '' } }));
};

export const GET: APIRoute = ({ props }) =>
  new Response(coverSvg(props.id as string, props.topic as string), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
