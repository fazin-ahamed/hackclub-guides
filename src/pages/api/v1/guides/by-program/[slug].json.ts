import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiGuidesByProgram } from '../../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const { programs } = await getApiCatalog();
  return programs.map((program) => ({ params: { slug: program.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const result = await getApiGuidesByProgram(params.slug ?? '', site);
  return result ? apiJson(result) : apiJson({ error: 'Program not found' }, { status: 404 });
};
