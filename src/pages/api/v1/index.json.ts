import type { APIRoute } from 'astro';
import { API_VERSION, apiJson, apiTemplateUrl, apiUrl } from '../../../lib/api';

export const prerender = true;

export const GET: APIRoute = ({ site }) =>
  apiJson({
    apiVersion: API_VERSION,
    description: 'Static, read-only catalog API for Hack Club Guides.',
    openapi: apiUrl(site, 'api/v1/openapi.json'),
    endpoints: {
      catalog: apiUrl(site, 'api/v1/catalog.json'),
      guides: apiUrl(site, 'api/v1/guides.json'),
      guide: apiTemplateUrl(site, 'api/v1/guides/{slug}.json'),
      programs: apiUrl(site, 'api/v1/programs.json'),
      program: apiTemplateUrl(site, 'api/v1/programs/{slug}.json'),
      topics: apiUrl(site, 'api/v1/topics.json'),
      topic: apiTemplateUrl(site, 'api/v1/topics/{slug}.json'),
      programsByStatus: apiTemplateUrl(site, 'api/v1/programs/status/{status}.json'),
      guidesByProgram: apiTemplateUrl(site, 'api/v1/guides/by-program/{slug}.json'),
      guidesByTopic: apiTemplateUrl(site, 'api/v1/guides/by-topic/{slug}.json'),
      searchIndex: apiUrl(site, 'api/v1/search-index.json'),
      stats: apiUrl(site, 'api/v1/stats.json'),
    },
    legacy: {
      guides: apiUrl(site, 'api/guides.json'),
      programs: apiUrl(site, 'api/programs.json'),
      topics: apiUrl(site, 'api/topics.json'),
    },
  });
