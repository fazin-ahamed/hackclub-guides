// A feed of every guide, built once at build time, so bots, Slack tools and program sites can list them.
// Served at /api/guides.json.
import type { APIRoute } from 'astro';
import { getGuides } from '../../lib/guides';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const guides = await getGuides();
  const url = (slug: string) => (site ? new URL(`${slug}/`, site).href : `/${slug}/`);
  // A thumbnail under public/ is resolved like url, so a consumer on another host can load it.
  const absolute = (u?: string) => (u && site && u.startsWith('/') ? new URL(u, site).href : u ?? null);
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
      // 9999 is the sort sentinel for a guide with no usable time; the feed says null instead.
      minutes: g.minutes < 9999 ? g.minutes : null,
      // The program's slug (see /api/programs.json) and its display name.
      ysws: g.ysws ?? null,
      program: g.yswsName ?? null,
      tags: g.tags,
      lastChecked: g.lastChecked ?? null,
      outdated: g.outdated,
      thumbnail: absolute(g.thumbnail),
    })),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
