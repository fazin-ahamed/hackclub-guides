import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Fields every guide can have. A guide with a missing or wrong field fails the build,
// so contributors get a clear error on their PR.
export const guideFields = z.object({
  type: z.enum(['guide', 'jam', 'batch', 'workshop', 'link']).optional(),
  author: z.string().optional(),
  ysws: z.string().optional(), // slug of a page in src/content/docs/ysws
  topics: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  time: z.string().optional(), // "1 hour", "2-3 hours"
  last_checked: z.coerce.date().optional(),
  thumbnail: z.string().optional(), // CDN URL after upload, or ./local.png before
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
