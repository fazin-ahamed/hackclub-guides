import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Fields every page can have. Guides, YSWS pages and the home page share one collection,
// so the rules only guides must follow (difficulty, time, topics, a real ysws slug, a url for
// links) are checked in src/lib/guides.ts, which fails the build with a clear error.
export const guideFields = z.object({
  type: z.enum(['guide', 'jam', 'batch', 'workshop', 'link']).optional(),
  author: z.string().optional(),
  ysws: z.string().optional(), // slug of a page in src/content/docs/ysws
  topics: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  time: z.string().optional(), // "1 hour", "2-3 hours"
  last_checked: z.coerce.date().optional(),
  thumbnail: z.string().optional(), // CDN URL (a local ./cover.png only shows after the upload script runs)
  url: z.string().url().optional(), // for type: link
  // YSWS program pages
  program: z
    .object({
      status: z.enum(['running', 'ended', 'upcoming']),
      site: z.string().url().optional(),
      color: z.string().optional(),
    })
    .optional(),
});

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema({ extend: guideFields }) }),
};
