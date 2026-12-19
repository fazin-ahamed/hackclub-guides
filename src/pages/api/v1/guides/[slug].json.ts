import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiGuide } from '../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const { guides } = await getApiCatalog();
  return guides.map((guide) => ({ params: { slug: guide.slug.replace(/^guides\//, '') } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const guide = await getApiGuide(params.slug ?? '', site);
  return guide ? apiJson(guide) : apiJson({ error: 'Guide not found' }, { status: 404 });
};
