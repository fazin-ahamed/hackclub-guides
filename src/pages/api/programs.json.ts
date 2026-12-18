// Every YSWS program with how many guides it has, counted the same way as the home page.
// Served at /api/programs.json.
import type { APIRoute } from 'astro';
import { getPrograms } from '../../lib/guides';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const programs = await getPrograms();
  const body = {
    count: programs.length,
    programs: programs.map((p) => ({
      slug: p.slug,
      name: p.name,
      description: p.description,
      status: p.status,
      guides: p.guides,
      url: site ? new URL(`ysws/${p.slug}/`, site).href : `/ysws/${p.slug}/`,
      site: p.site ?? null,
    })),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
