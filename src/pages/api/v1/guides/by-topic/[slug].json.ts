import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiGuidesByTopic } from '../../../../../lib/api';

export const prerender = true;

// Only the topics that exist get a file. Every other address is the host's 404 page.
export const getStaticPaths: GetStaticPaths = async () => {
  const { topics } = await getApiCatalog();
  return topics.map((topic) => ({ params: { slug: topic.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const result = await getApiGuidesByTopic(params.slug ?? '', site);
  if (!result) throw new Error(`No topic with slug ${params.slug}`);
  return apiJson(result);
};
