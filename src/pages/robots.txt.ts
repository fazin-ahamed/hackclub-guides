// Everyone is welcome to read and index the guides, search engines and the programs people use to read the web
// for them. The sitemap and /llms.txt say where everything is.
import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${new URL('/sitemap-index.xml', site).href}`,
      `# A short map of the site for programs: ${new URL('/llms.txt', site).href}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
