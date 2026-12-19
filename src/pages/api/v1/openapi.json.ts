import type { APIRoute } from 'astro';
import { apiJson } from '../../../lib/api';
import { openApiDocument } from '../../../lib/openapi';

export const prerender = true;

export const GET: APIRoute = ({ site }) => apiJson(openApiDocument(site));
