import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Fields every page can have. Guides, YSWS pages and the home page share one collection,
// so the rules only guides must follow (difficulty, time, topics, a real ysws slug, a url for
// links) are checked in src/lib/guides.ts, which fails the build with a clear error.
export const guideFields = z.object({
  type: z.enum(['guide', 'jam', 'batch', 'workshop', 'link']).optional(),
  author: z.string().optional(), // one name; use authors for more people or a GitHub picture
  // Who wrote it. github shows their GitHub picture and links to their profile.
  authors: z.array(z.object({ name: z.string(), github: z.string().optional() })).optional(),
  // Anyone else to thank: art, photos, testing, the original version.
  credits: z.array(z.object({ name: z.string(), for: z.string(), url: z.string().url().optional() })).default([]),
  source: z.string().url().optional(), // where the guide first lived, like a workshops.hackclub.com page
  ysws: z.string().optional(), // slug of a page in src/content/docs/ysws
  topics: z.array(z.string()).default([]), // the first is the guide's main topic, where the sidebar files it
  // The subcategory inside its main topic, like "Raspberry Pi" under Hardware (the list is in src/lib/categories.ts).
  // Left out, the site picks one from the title.
  category: z.string().optional(),
  // Its place in a series inside that subcategory: 1, 2, 3... Guides with an order come first, in that order.
  order: z.number().optional(),
  languages: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]), // extra words a guide is found by, like ["version control", "pcb"]; shown as chips
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  time: z.string().optional(), // "1 hour", "2-3 hours"
  last_checked: z.coerce.date().optional(),
  thumbnail: z.string().optional(), // CDN URL (a local ./cover.png only shows after the upload script runs)
  url: z.string().url().optional(), // for type: link
  license: z.string().optional(), // the original's licence when it isn't this repo's, like "CC BY-SA 4.0"
  slides: z.string().url().optional(), // a slide deck, shown above the guide: Google Slides, Figma, Canva, Pitch, Slides.com, OneDrive embed or a PowerPoint file at a web address play in the page; any other link is an "Open the slides" link
  video: z.string().url().optional(), // a walkthrough video, shown above the guide
  imported: z.boolean().optional(), // made by scripts/import-guides.mjs, which may rewrite it
  // Set to false on guides that are not a build (reference, tips, process, links): hides the "You built it!" card.
  finish: z.boolean().optional(),
  // Up to 3 guide slugs (like first-website) for "What to build next". Left out, the site picks them.
  // (Not `next`: Starlight already uses that for its previous/next links.)
  build_next: z.array(z.string()).max(3).optional(),
  // YSWS program pages
  program: z
    .object({
      status: z.enum(['running', 'ended', 'upcoming']),
      site: z.string().url().optional(),
      color: z.string().optional(), // background behind the logo, like the program's own site
      background: z.string().optional(), // the program's own background picture: /programs/<slug>/background.<ext>
      icon: z.string().optional(), // small square picture for the sidebar and guide pages: /programs/<slug>/icon.png
      logo: z.string().optional(), // the program's wordmark for cards: /programs/<slug>/logo.webp
      art: z.string().optional(), // who made the logo, shown on the program page
      // Where finished projects get submitted. Guides for a running program end with a button to it.
      submit: z.string().url().optional(),
      // The program's Slack channel for questions: "Stuck?" on its guides opens it.
      help: z.object({ channel: z.string(), id: z.string().regex(/^C[A-Z0-9]{6,}$/) }).optional(),
    })
    .optional(),
});

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema({ extend: guideFields }) }),
};
