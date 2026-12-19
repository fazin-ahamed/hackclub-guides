import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiProgram } from '../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const { programs } = await getApiCatalog();
  return programs.map((program) => ({ params: { slug: program.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const program = await getApiProgram(params.slug ?? '', site);
  return program ? apiJson(program) : apiJson({ error: 'Program not found' }, { status: 404 });
};
