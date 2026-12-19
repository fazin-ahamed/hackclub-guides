import type { APIRoute } from 'astro';
import { apiJson, getApiSearchIndex } from '../../../lib/api';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => apiJson(await getApiSearchIndex(site));
