// The docs for writing guides, the website and the API, in one text file, so a program can read how the site
// works in a single request. Guides are not included: there are hundreds, and each has its own .md address.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const docs = (await getCollection('docs'))
    .filter((e) => e.id.startsWith('docs/'))
    .sort((a, b) => a.id.localeCompare(b.id));
  const parts = [
    '# Hack Club Guides: docs',
    '',
    '> How to write a guide, how the website is built and how to use the JSON API. Source: https://github.com/fazin-ahamed/hackclub-guides',
    '',
  ];
  for (const e of docs) {
    parts.push('---', '', `# ${e.data.title}`, '', `Page: ${new URL(`/${e.id}/`, site).href}`, '', (e.body ?? '').trim(), '');
  }
  return new Response(parts.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
