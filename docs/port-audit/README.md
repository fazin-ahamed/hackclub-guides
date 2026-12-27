# Workshops migration audit

27 December 2026 · [hackclub-guides at ed8dae0a](https://github.com/fazin-ahamed/hackclub-guides/tree/ed8dae0a)

## Where it stands now

Everything below this section describes the site **before** the fixes on the `ready-for-workshops` branch. The CSV files are from then too. This is what changed.

| Blocker | Now |
| --- | --- |
| Presentations | A guide has its own controls for presenting, opening the source, the PDF, leader notes, the poster and the video, and each part of a series keeps its own. The API lists them too. All 34 online decks open and show their slides without signing in. |
| Old addresses | All 302 addresses in [routes.csv](routes.csv) were tried on a production build. 300 end on a page here, and part links end on a heading that exists. `/banner/` and `/content/*` go to another site and weren't followed. |
| Services | Conduct in 11 languages, privacy and terms, safeguarding, newsletters, previews and the old APIs are here. |
| Translations | All 37 locale pages of Workshops are here, with a language choice on the guide. |
| Pictures | Guide pictures are on cdn.hackclub.com. Pages know their sizes, so nothing jumps while they load. The heaviest PDFs, pictures and recordings were replaced with smaller copies. |
| Lost material | The first import dropped pictures, audio and videos whose links looked dead. The ones the Internet Archive or the original site still had are back, most of them in Seven Segment Display, micro:bit Flappy Bird, Python Turtle and the music theory guide. |
| Descriptions | Every picture says what it shows, in guides, docs, translations and newsletters. |
| Quality | The workshops that needed Replit or Glitch are rewritten, section links work, and licences and dead services are cleaned up. The open flags are in [guide-flags.md](../guide-flags.md). |

What is still open:

- **469 of the 573 guides have no check date.** Nobody has followed them from start to finish. The other 104 have one.
- **83 pictures of old workshops are gone everywhere**, mostly in Full-Stack Todo App and the Christmas tree in Python. Their steps still read on their own, but new screenshots would help. [lost-pictures.csv](lost-pictures.csv) lists each one.
- Old newsletters lost some pictures for good: 41 on Google, 13 on Slack and 17 on postal.hackclub.com, which doesn't answer any more. The Internet Archive has none of them. The Google and postal ones are in the same list, and the postal ones are marked on their page. Someone at Hack Club may still have those files.
- Nest only serves files, so it can't make smaller pictures or show previews. Workshops needs the normal `npm run build` and `npm start`.
- Set `SITE_URL` to the Workshops address and change the repository links in `src/lib/site.ts` during the port.
- Loading speed wasn't measured on real phones.
- The leader notes of the AI comic workshop are on HackMD, which couldn't be reached from the network used here. The Internet Archive's copy is an early draft of the guide itself, so nothing would be lost with them.

## The audit

**Keep Workshops serving its existing routes until the migration passes the checks below.** A direct replacement would break five links on the current Workshops home page, all 37 translated workshop paths tested, and the conduct, privacy and safeguarding pages. The new library already has most of the lessons. The biggest missing pieces for club leaders are the resources that went with them.

## What to keep

The library builds 576 guides, 68 program pages and 11 topics. It has searchable text, filters for program, topic, language, level and time, shareable filter URLs, guide credits, previous and next links, full Markdown copies and a versioned JSON API. Search indexed 687 pages including docs. All five repository tests passed.

Keep the library at `/`, guides at `/guides/<slug>/`, programs at `/ysws/<slug>/`, and the existing Workshops paths alongside them. Preserve the source Markdown and Git history. A second import could overwrite edited guides that still have `imported: true`.

## 1. Keep existing links and services working

[302 HTTP checks](routes.csv) cover source paths against a local production Next.js build. A 404 here means the **candidate** lacks the route. The two draft retirement PRs run on their respective source domains once deployed.

| Source | What the candidate serves | Work before switching domains |
| --- | --- | --- |
| [Workshops directory](https://github.com/hackclub/workshops/blob/8334d6f/manifest.json) | 129 of 134 distinct local workshop links redirect. The 135th entry, Draw Dino, is an external link. | Add the five aliases below. Keep Draw Dino discoverable at `/guides/draw-a-dino/`. |
| [Workshop files](https://github.com/hackclub/hackclub/tree/bde4d13/workshops) | Of 183 README paths, 152 redirect, `/orpheus/` renders directly and 30 return 404, including the five above. | Review the other 25 individually. Preserve useful merged lessons. Give retired projects a clear explanation and relevant replacement. |
| Translations | All 25 Portuguese and 12 Spanish locale paths return 404. Jams also has Greek translations for webOS parts 1 and 2. | Keep locale URLs and language choices. Check the standalone Portuguese `leadership_team_br` page too. The language filter currently means programming language. |
| [Jams](https://github.com/hackclub/jams/tree/b90844a/jams) | 30 of 33 landing paths redirect. All 28 parts exist as headings, but their old part URLs return 404 on the candidate. | [Jams PR 381](https://github.com/hackclub/jams/pull/381) covers the part anchors, short links, tags and three exceptions. Verify both domains before retiring Jams. |
| [Guides](https://github.com/hackclub/guides/tree/dcf5844/app) | The old directory linked out. Its `/api/guides` returned an array. The new `/api/v1/guides.json` returns an object. | [Guides PR 12](https://github.com/hackclub/guides/pull/12) keeps the old Airtable API. Preserve that boundary. No DNS address resolved for guides.hackclub.com during the audit. |

### Five broken directory links

| Current URL | Verified target in the candidate |
| --- | --- |
| `/colorful_grammar/` | `/guides/colorful-grammar/` |
| `/hosting/` | `/guides/guide-to-web-dev-05-deploying-a-site/` |
| `/particle_physics/` | `/guides/particle-physics/` |
| `/speak_colors/` | `/guides/speak-colors/` |
| `/splatter_paint/` | `/guides/splatter-paint/` |

[old-addresses.mjs](../../src/lib/old-addresses.mjs) only reads a surviving guide's single `source`. Four lessons retained their Jams addresses. Hosting was merged and [its redirect](../../src/lib/redirects.mjs) starts at `/guides/hosting`, leaving `/hosting/` behind. Keep explicit aliases for merged sources and test the original paths. Different projects sometimes share a name. For example, `/sprig/` is the leader workshop and `/batch/sprig` is the game tutorial.

### Workshops also hosts services

- Preserve [conduct](https://workshops.hackclub.com/conduct/) with its 11 language files, [privacy and terms](https://workshops.hackclub.com/privacy-and-terms/) with the `/privacy` alias, and [safeguarding](https://workshops.hackclub.com/safeguarding-policy/). All three live pages returned 200. All three candidate paths returned 404.
- Keep [newsletter archives, banner, submissions, bounty, branch previews and external previews](https://github.com/hackclub/workshops/tree/8334d6f/pages) reachable until each has an agreed destination. Preserve `/content/*` asset URLs. The current site pulls edits from `hackclub/hackclub/workshops` and revalidates in 30 seconds. The candidate builds from its own Markdown. Pick one place to edit each lesson and update edit, history and issue links together.
- Inventory [the API](https://github.com/hackclub/workshops/tree/8334d6f/pages/api) before replacing it. `/api/workshops` and `/workshops.json` expose grouped sections in the source. Both returned 500 on the live host during this check. The candidate returns 404. Check consumers and preserve the shape if used. Keep locale, language and pattern endpoints with their callers. The old Share form posts projects to `/api/share`. A link to Slack does something different. No submissions were sent.
- Keep the current hosting configuration in view. [Workshops](https://github.com/hackclub/workshops/blob/8334d6f/next.config.js) uses a `/workshops` asset prefix and rewrite. Check assets on a preview of the actual target project, including old deep links and direct refreshes.

## 2. Restore the tools used during a club meeting

[Resource inventory for 26 singles, seven batches and 28 parts](jam-resources.csv). “Absent” means the exact original URL was absent from the rendered main content. It may have an equivalent. A player means the page includes the embed markup. Provider access still needs a signed-out check.

| Resource | Original Jams | Candidate |
| --- | --- | --- |
| Single presentations | 17 play links | 14 embedded Figma prototypes, two link-only decks and one missing deck |
| Individual batch presentations | 16 play links | None of the 16 part links survive. Nine Figma presentations span 3D Armory, Sprig and webOS. Seven Google Slides decks belong to Oscillart. |
| PDF copies | 29 references, including seven local Oscillart files | None of the original PDF URLs appear in the corresponding guide. |
| Leader materials | 16 posters and seven notes links | No original poster URLs and only two notes URLs in the body. No dedicated controls for them. |
| Video | Six recordings | Five players. Story Game loses its recording and its deck. |

[Jams' viewer](https://github.com/hackclub/jams/blob/b90844a/components/presentationSlider.js) distinguishes presenting, editing the source and viewing the PDF. [The importer](../../scripts/import-guides.mjs#L362) picks one slides URL. Its batch loop takes headings, authors and text from each part but drops the part's media. [The renderer](../../src/components/GuideEnd.tsx#L19) only consumes one deck and one video per guide.

1. Retain separate source, presentation, PDF, notes, poster and video links per lesson. Keep part navigation and links to the existing headings. Offer Present, Open source and Download PDF when available, with keyboard access and a usable fallback on phones. Preserve a way to switch between slides and video. Check sharing permissions signed out.
2. Reuse [the existing media renderer](../../src/lib/embeds.ts#L388). It recognizes Figma `/proto`, `/file` and `/design`, but Godot uses `/deck` and `/slides`. BakeBuild's SharePoint share link also falls back to a link. Provide an accessible link or PDF where a provider disallows embedding. Check Custom Snowglobe manually because the source and play fields are reversed.
3. Restore Story Game's Figma deck and move its recording to a stable CDN URL. Its MP4 filename sits inside a rescue query string, which the video check removes before checking the file extension. Provide a link even when a player cannot render. Review the two original AI access links before reusing them.
4. Preserve credits and translated resources. Verify each part's timing and instructions rather than applying one duration to a whole series. Keep the seven original [Oscillart PDFs](https://github.com/hackclub/jams/tree/b90844a/public/assets/oscillartfiles) accessible while migrating them.

### Directory coverage

[Directory comparison](directory.csv) matches 22 Jams cards and 29 entries recovered from [the first Guides import](https://github.com/fazin-ahamed/hackclub-guides/tree/79c23196/src/content/docs/guides). They overlap on 21 links. Of the 30 distinct entries, 15 match a source URL after removing query strings and trailing slashes, 13 have likely equivalents to review and two have no confirmed match. The old Linux page was marked gone in the importer. Reactive was a Figma link card. Check the material before restoring either. The original Airtable export is unavailable, so this is a lower bound on historical coverage.

## 3. Fix images and check lesson quality

[Review queue for all 576 guides](guide-review.csv) · [20 image failures with source lines](image-failures.csv)

- **16 image URLs returned 404 across seven guides** when retried with GET. Six are in the CoreXY printer guide and three in the keyboard PCB guide. Four more need manual checks after a redirect, denied access or no response. Replace missing screenshots or recreate the step before uploading. Rewriting a broken URL alone cannot recover the picture.
- In rendered lesson bodies, 3,994 of 4,330 image placements use direct Hack Club CDN URLs. Another 279 placements across 34 guides use 272 external or rescue URLs, including one rescue URL. The review CSV counts each URL once per guide, so reused URLs can appear in multiple rows. The remaining 57 placements are YouTube preview images generated by the renderer. Use a CDN poster or local play control for those. All 134 authored cover URLs use the CDN. The other 442 covers are generated drawings. These counts exclude site chrome, program artwork, author avatars and screenshots inside code examples.
- Of the 272 non-direct lesson URLs, 252 returned image headers. The [upload script](../../scripts/upload-images.mjs) dry run separately found 274 external candidates across all 727 source pages, including hidden and non-guide content. Reuse its manifest and retries. Complete the upload **before** the port, then check built image URLs so a failed transfer cannot silently ship. Never upload private or expiring links. No assets were uploaded during this audit.
- **495 guides lack a recorded check date.** Of the [existing review flags](../guide-flags.md), 87 published guides carry Rewrite and 34 carry Needs work, with one overlap. Thirty-one of those 120 guides already have a check date. Reconcile flags with actual test results. The site's zero “outdated” count excludes undated guides.
- **21 missing link targets across 14 guides** survived the link tests. The deployment chapter, for example, links to `#04-git-and-github.md` instead of the previous page. Check fragments against heading IDs and named anchors. Replit appears in 111 bodies, including migration notes. Test the actual starter and final result before classifying a lesson as broken.
- Apply the [contributor checklist](../../src/content/docs/docs/write/checklist.md). Start from a fresh environment, verify prerequisites and cost, follow each step, compare the output, check keyboard and mobile use, and run the final project. Record the result and date. Fold short fragments like Fallen's shell chapter into a complete tutorial if they cannot stand alone. Give slide-only guides such as Kaboom a working fallback. Keep time, difficulty and hardware needs realistic.
- Check attribution and permission records before republishing. The catalog has 97 entries marked “No license in the source repo”, 57 marked “none” and 154 with an empty license field. These labels alone do not establish permission. Preserve the existing CC BY-SA credits. Review 1,189 empty or missing image descriptions in the rendered lessons, starting with instructional screenshots. Decorative images should retain empty alt text.

## 4. Next.js delivery

Keep static generation of the content, Pagefind search, the first page of cards, opt-out of mass sidebar prefetching, and the deferred PDF and 3D viewers. The production build generated 3,515 paths. Two sampled optimizer requests returned AVIF. The [Nest export](../../next.config.ts) disables the optimizer, so the current preview does not represent serving through Next.js.

| Local production page | Raw HTML | Compressed HTML response | Initial script files, estimated gzip |
| --- | ---: | ---: | ---: |
| Home | 369 KiB | 57 KiB | 233 KiB |
| Blink | 355 KiB | 55 KiB | 220 KiB |
| Oscillart | 698 KiB | 111 KiB | 220 KiB |
| webOS | 1,230 KiB | 143 KiB | 220 KiB |

- **Serve the normal Next.js build on Workshops.** Retain the existing `next build` plus Pagefind step. Verify the index, optimizer, caching and deployment size on the target host. [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) require a custom loader for image optimization. Keep Nest deployment separate.
- **Reserve space for screenshots.** Only seven body images include both dimensions. Record intrinsic dimensions during upload, emit them with accurate `sizes`, and preserve responsive CSS. The guide covers already reserve space. There are 3,334 responsive images and 980 without lazy loading. [The current transform](../../src/lib/embeds.ts#L99) handles isolated pictures but misses many inline images. Prioritize the visible hero, then lazy-load below-the-fold media. See the [Next.js image reference](https://nextjs.org/docs/app/api-reference/components/image).
- **Measure the shared layout and JSON.** Median raw guide HTML is 426 KiB and nine pages exceed 1 MiB. The lexer guide is 3,230 KiB with about 1,912 KiB of inline script text. Inspect repeated navigation, serialized content and code highlighting before splitting lessons. The home page fetches a 253 KiB `/library.json` after hydration. Both Nest and local Next returned 259,029 bytes with compression requested. Check compression and cache invalidation on the target CDN. Confirm a new deployment updates the catalog.
- Set `SITE_URL=https://workshops.hackclub.com` before building. Replace the hardcoded [repository links](../../src/lib/site.ts) in the port, contributor scripts, docs and templates. Check canonical URLs, sitemap, Open Graph images, Markdown links and API responses for the old host. Keep deployment credentials and the Nest workflow out of the Workshops changes.
- Compare mobile loading and interaction in a production preview using the [Next.js production checklist](https://nextjs.org/docs/app/guides/production-checklist). The table uses direct HTTP GETs and gzip estimates for linked script files. It does not measure browser execution, layout shifts or field performance.

## Acceptance checks for the single port PR

1. Exercise the route inventory on the Workshops preview, including redirects, locale selection, policy pages, newsletter examples and API responses. Verify the final content and target headings after following each redirect. Keep the old sites active until the new targets resolve.
2. Review the resource inventory signed out. Test a Figma prototype, Godot, a slide and video pair, a Sprig part, an Oscillart PDF and a translated chapter. Check credits, final projects, downloads and copyable examples.
3. Resolve the image failures, test CDN delivery and review the flagged lessons. Publish only guides with a working path from prerequisites to result. Retain a useful landing page for retired links.
4. Run type checks, build, picture checks and tests on the target. Confirm production output and link behavior before switching domains.

### Evidence and limits

Fetched the main branches of [Jams](https://github.com/hackclub/jams/tree/b90844a), [Guides](https://github.com/hackclub/guides/tree/dcf5844), [Workshops](https://github.com/hackclub/workshops/tree/8334d6f) and [workshop content](https://github.com/hackclub/hackclub/tree/bde4d13/workshops). Excluded fork-only retirement changes from the source counts. Ran `npm ci`, `npm run check`, `npm run build`, `npm test`, `npm run check-pictures` and `npm run upload-images -- --dry-run --remote`. The picture checker reported 1,220 warnings and no errors. The build reported code highlighting fallbacks.

The inventories cover the published catalog, rendered lesson bodies and original route families. Counts describe the inspected revision. HTTP checks used the production server locally and selected live pages. A sample of 32 direct CDN lesson URLs and eight covers returned image headers after redirects. I did not run every project, test every remote asset, authenticate to Airtable or validate every presenter's access. The Chrome DevTools tracing tool was unavailable, so browser timings remain unmeasured. No app, deployment or remote repository was changed.
