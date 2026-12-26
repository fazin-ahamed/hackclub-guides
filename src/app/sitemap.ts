import type { MetadataRoute } from 'next';
import { getCollection, lastUpdated } from '../lib/content';
import { redirectedGuides } from '../lib/redirects.mjs';
import { abs } from '../lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = (await getCollection()).filter((e) => !redirectedGuides.has(e.id));
  return [
    ...pages.map((e) => ({ url: abs(e.id === 'index' ? '/' : `/${e.id}/`), lastModified: lastUpdated(e.filePath) })),
    ...['orpheus', 'heidi', 'hackclub'].map((p) => ({ url: abs(`/${p}/`) })),
  ];
}
