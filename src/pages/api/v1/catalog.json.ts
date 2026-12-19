import type { APIRoute } from 'astro';
import { apiJson, getApiCatalog } from '../../../lib/api';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => apiJson(await getApiCatalog(site));
