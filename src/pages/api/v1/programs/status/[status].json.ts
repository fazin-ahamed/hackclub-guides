import type { APIRoute, GetStaticPaths } from 'astro';
import { PROGRAM_STATUSES, apiJson, getApiProgramsByStatus } from '../../../../../lib/api';

export const prerender = true;

// Only the three known statuses get a file. Every other address is the host's 404 page.
export const getStaticPaths: GetStaticPaths = () => PROGRAM_STATUSES.map((status) => ({ params: { status } }));

export const GET: APIRoute = async ({ params, site }) => apiJson(await getApiProgramsByStatus(params.status ?? '', site));
