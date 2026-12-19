import type { APIRoute } from 'astro';
import { apiJson, getApiStats } from '../../../lib/api';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => apiJson(await getApiStats(site));
