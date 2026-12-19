import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiTopic } from '../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const { topics } = await getApiCatalog();
  return topics.map((topic) => ({ params: { slug: topic.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const topic = await getApiTopic(params.slug ?? '', site);
  return topic ? apiJson(topic) : apiJson({ error: 'Topic not found' }, { status: 404 });
};
