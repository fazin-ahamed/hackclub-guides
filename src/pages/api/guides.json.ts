// A feed of every guide, built once at build time, so bots, Slack tools and program sites can list them.
// Served at /api/guides.json.
import type { APIRoute } from 'astro';
import { getGuides } from '../../lib/guides';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const guides = await getGuides();
  const url = (slug: string) => (site ? new URL(`${slug}/`, site).href : `/${slug}/`);
  const body = {
    count: guides.length,
    guides: guides.map((g) => ({
      slug: g.slug,
      title: g.title,
      description: g.description,
      url: url(g.slug),
      // A link guide opens another site; its own page is only a stub.
      external: g.href ?? null,
      topics: g.topics,
      languages: g.languages,
      difficulty: g.difficulty ?? null,
      time: g.time ?? null,
      minutes: g.minutes,
      program: g.yswsName ?? null,
      lastChecked: g.lastChecked ?? null,
      outdated: g.outdated,
      thumbnail: g.thumbnail ?? null,
    })),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
