import type { APIRoute } from 'astro';
import { apiJson, getApiCatalog } from '../../../lib/api';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const { apiVersion, generatedAt, programs } = await getApiCatalog(site);
  return apiJson({ apiVersion, generatedAt, count: programs.length, programs });
};
