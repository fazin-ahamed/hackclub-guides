// Every topic with how many guides it has, counted the same way as the home page tabs.
// Served at /api/topics.json.
import type { APIRoute } from 'astro';
import { getGuides } from '../../lib/guides';
import { sortTopics } from '../../lib/topics';

export const prerender = true;

export const GET: APIRoute = async () => {
  const guides = await getGuides();
  const topics = sortTopics([...new Set(guides.flatMap((g) => g.topics))]).map((name) => ({
    name,
    guides: guides.filter((g) => g.topics.includes(name)).length,
  }));
  return new Response(JSON.stringify({ count: topics.length, topics }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
