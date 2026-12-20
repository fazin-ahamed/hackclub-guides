import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiGuidesByTopic } from '../../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const { topics } = await getApiCatalog();
  return topics.map((topic) => ({ params: { slug: topic.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const result = await getApiGuidesByTopic(params.slug ?? '', site);
  return result ? apiJson(result) : apiJson({ error: 'Topic not found' }, { status: 404 });
};
