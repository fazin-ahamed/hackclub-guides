// Every guide, program page and docs page as plain Markdown, at its own address plus ".md"
// (/guides/blink.md next to /guides/blink/). Built for people and programs that want the text without
// the page around it: a script, a search tool, an assistant reading a guide. Pages link to theirs with
// <link rel="alternate" type="text/markdown"> (see src/route-data.ts), and /llms.txt lists them.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('docs')).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));

/** A program page is MDX. Drop its import lines and the components, which only mean something on the page. */
const plain = (body: string) =>
  body
    .replace(/^import .+$/gm, '')
    .replace(/^<[A-Z][\w.]*\b[^>]*\/>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export const GET: APIRoute = ({ props, site }) => {
  const { entry } = props as { entry: Awaited<ReturnType<typeof getCollection<'docs'>>>[number] };
  const d = entry.data;
  const page = new URL(entry.id === 'index' ? '/' : `/${entry.id}/`, site).href;
  const lines = [`# ${d.title}`, ''];
  if (d.description) lines.push(`> ${d.description}`, '');
  lines.push(`Page: ${page}`);
  if (d.topics?.length) lines.push(`Topics: ${d.topics.join(', ')}`);
  if (d.languages?.length) lines.push(`Languages: ${d.languages.join(', ')}`);
  if (d.difficulty) lines.push(`Level: ${d.difficulty}`);
  if (d.time) lines.push(`Time: ${d.time}`);
  if (d.ysws) lines.push(`Program: ${d.ysws}`);
  if (d.type === 'link' && d.url) lines.push(`Opens: ${d.url}`);
  lines.push('', plain(entry.body ?? ''), '');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
