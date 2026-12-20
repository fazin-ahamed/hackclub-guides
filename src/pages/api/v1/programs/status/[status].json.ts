import type { APIRoute, GetStaticPaths } from 'astro';
import { PROGRAM_STATUSES, apiJson, getApiProgramsByStatus } from '../../../../../lib/api';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = () => PROGRAM_STATUSES.map((status) => ({ params: { status } }));

export const GET: APIRoute = async ({ params, site }) => {
  const status = params.status ?? '';
  if (!(PROGRAM_STATUSES as readonly string[]).includes(status)) {
    return apiJson({ error: 'Unknown program status' }, { status: 404 });
  }
  return apiJson(await getApiProgramsByStatus(status, site));
};
