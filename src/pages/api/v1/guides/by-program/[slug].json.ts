import type { APIRoute, GetStaticPaths } from 'astro';
import { apiJson, getApiCatalog, getApiGuidesByProgram } from '../../../../../lib/api';

export const prerender = true;

// Only the programs that exist get a file. Every other address is the host's 404 page.
export const getStaticPaths: GetStaticPaths = async () => {
  const { programs } = await getApiCatalog();
  return programs.map((program) => ({ params: { slug: program.slug } }));
};

export const GET: APIRoute = async ({ params, site }) => {
  const result = await getApiGuidesByProgram(params.slug ?? '', site);
  if (!result) throw new Error(`No program with slug ${params.slug}`);
  return apiJson(result);
};
