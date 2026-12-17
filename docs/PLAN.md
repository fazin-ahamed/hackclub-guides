# Plan: one Hack Club guides site

Build one new guides library in Astro with Svelte for the interactive parts and Hack Club’s own design system, holding guides from guides, workshops, jams and YSWS programs, sortable by program, skill level and topic. Host it on a free Vercel or GitHub Pages address until HQ can point guides.hackclub.com at it. Guides are Markdown files anyone can PR, checked automatically, with dates that flag outdated ones.

## What the #meta thread criticized

The thread (anonymous post, 50 upvotes to 4) boils down to five problems: guides are scattered, hard to find, often outdated, hard to contribute to, and program guides disappear when a program ends.

| Problem | Who raised it | What they said |
| --- | --- | --- |
| Scattered across sites | OP, Kavya (jolly kvg), crabby605, eps | Guides live on guides, workshops and jams; resources are spread over many sites; one repo would be easier to maintain than three |
| Hard to find | OP, btz, evil stunt, Kavya | People don’t know guides.hackclub.com exists; it isn’t signposted; Kavya found jams and workshops only through toolbox.hackclub.com |
| Program guides get lost | OP, Kavya | Guides from static, 555 timer, Resolution and Blueprint’s mouse guide are well made but hard to reach once the program ends |
| Outdated and uneven quality | Msw Chika, OP | Many guides are 2 to 6 years old; anything Svelte from 2 years ago no longer works; jams.hackclub.com looks unmaintained |
| Hard to contribute | Msw Chika | Submitting a guide should be much easier; the site needs a rebrand |
| Thin beginner range | OP, crabby605, Tanuki, jazil | Beginners want more than hackpad; sort guides by skill level and language; add hardware and very easy CAD guides like bakebuild |
| guides.hackclub.com points to YSWS only | crabby605 | The guides site mostly sends people to YSWS programs instead of being a library |

eps (HQ) answered: PRs welcome to any of the three sites, pick one to keep, PR in the best guides from the others and from finished programs, and turn the other two into redirects. A nice UI or an API is welcome too. crabby605 voted for the guides.\* domain.

## The three sites and repos today

Only jams has its content in its own repo, a guides list in a file, and CI on every PR; guides.hackclub.com is a thin Airtable link list and workshops’ content lives in a different repo.

| Site | Repo | Stack | Where content lives | How you add a guide | Last real activity |
| --- | --- | --- | --- | --- | --- |
| [guides.hackclub.com](https://guides.hackclub.com) | [hackclub/guides](https://github.com/hackclub/guides) | Next.js 16, Tailwind, TypeScript | An Airtable table (name, description, image, type, link); cards link out to other sites | No way yet: README says “Form coming soon” | 10 commits, Dec 9 to 12 2025 by reemlifa, last a CDN fix Mar 31 2026 |
| [workshops.hackclub.com](https://workshops.hackclub.com) | [hackclub/workshops](https://github.com/hackclub/workshops) | Next.js 16, Theme UI, Bun, MDX | 184 Markdown workshops in the workshops/ folder of [hackclub/hackclub](https://github.com/hackclub/hackclub), fetched from GitHub | PR to hackclub/hackclub with frontmatter (name, description, author, img); rules on the 2021 “Submitting a Workshop” page | Site: dependency bumps to Sep 2026. Content: only link and branding fixes since May 2026 |
| [jams.hackclub.com](https://jams.hackclub.com) and [/guides](https://jams.hackclub.com/guides) | [hackclub/jams](https://github.com/hackclub/jams) | Next.js 16, next-mdx-remote, Bun | 26 single jams, 7 multi-part batches as Markdown in jams/, plus 22 guide links in guides\_data/data.json | Fork, add a folder with frontmatter (title, contributor, difficulty, keywords, timeEstimate, slug), open a PR | /guides page added Jul 2026 by Kai Pereira; CDN link fix Sep 2026; CI runs lint, format and build |

Things that matter for the plan:

- workshops.hackclub.com also serves the Code of Conduct, privacy terms and safeguarding policy, so its domain cannot simply redirect away.
- jams/guides\_data/data.json already has the fields people asked for: Keyword (Hardware, CAD, Web Development and more), Difficulty and TimeEstimate. It already holds Blueprint’s mouse and hackpad, Pathfinder, Hermes, Solder, Highway and Riceathon guides.
- guides.hackclub.com’s code reads AIRTABLE\_API\_KEY while its README tells you to set AIRTABLE\_PAT, and the live page showed no guide cards when fetched (it may load them in the browser).
- Most jams guide links point at program sites (blueprint, hermes, highway), so the guide dies when that site goes down. That is the “lost after the program ends” problem in code form.

**workshops.hackclub.com is the biggest content source, but not the base.** It holds about 184 workshops, more than the other two sites together, so it is where most of the library’s guides will come from. It is not a good base for the new site because:

- The workshops live in the workshops/ folder of hackclub/hackclub, not in the workshops site’s own repo. They are plain Markdown, so they are easy to move.
- Each has only a name, description and author (118 have an image, 32 have translations). There is no difficulty, topic or date, so those have to be added during the move.
- 109 of them tell readers to use repl.it or Replit, which has changed a lot since; a few use Glitch, which no longer hosts projects. Most were written for the 2020 workshop bounty.
- The old submission rules banned hardware and desktop software, so there is nothing for hardware or CAD.
- The site also hosts the Code of Conduct, privacy terms and safeguarding policy.

## Stack, hosting and redirects

Start a new Astro site instead of extending any of the three Next.js apps, host it on a free address now, and hand HQ a redirect map for when the domain is free.

**Stack:**

- **Astro with Starlight**, Astro’s docs theme. It is what [Hack Club Orchard’s docs](https://github.com/hackclub/orchard/tree/main/apps/docs) are built on (Starlight 0.43, Astro 7.4), and it gives you the sidebar layout, an “on this page” outline, dark mode, Pagefind search, “last updated” dates and “edit this page” links without writing them.
- **Content collections** for guides: each guide is a Markdown or MDX file, and a Zod schema in `src/content.config.ts` (extending Starlight’s) checks every file’s frontmatter. A guide with a missing or wrong field fails the build, which gives you most of the CI checks for free.
- **Svelte islands** only where the page needs to react: the filter and sort bar on the library home and YSWS pages, and the “report a problem” button. Everything else stays plain Astro.
- **Pagefind** search comes with Starlight, so there is no server and it works on static hosting.

**Hosting while there is no domain:**

- Deploy to Vercel or GitHub Pages from the start, so every PR gets a preview link and people can use the site right away.
- Keep all internal links relative and set the base URL in one place (`site` in `astro.config.mjs`), so moving to guides.hackclub.com later is a one-line change plus HQ’s DNS switch.
- Where the repo lives is an open point: start in your own repo and transfer it to the hackclub org later, or open a PR that replaces hackclub/guides. Ask eps which he prefers.

**Redirects (ship as a file, HQ switches them later):**

| Old address | New address | Notes |
| --- | --- | --- |
| guides.hackclub.com | the new site | Domain switch by HQ |
| jams.hackclub.com/jam/\<slug> and /batch/\<slug> | /guides/\<slug> | 301 per slug, generated from the jams folder |
| jams.hackclub.com/guides | / |  |
| workshops.hackclub.com/\<slug> | /guides/\<slug> | Once that workshop is migrated |
| workshops.hackclub.com/conduct, privacy, safeguarding | stay where they are | HQ’s call; many Slack links point there |

## Hack Club UI

Use Hack Club’s official design system, [hackclub/theme](https://github.com/hackclub/theme) v2.0.1 (updated Dec 10 2026), instead of building a look from scratch. It is framework-free: tokens, CSS and web components that its README says work in Astro and Svelte.

| Package | What you get | How the guides site uses it |
| --- | --- | --- |
| @hackclub/tokens | Colors (light and dark), type, spacing, radii, shadows as CSS variables, JSON and a Tailwind v4 theme | `--hc-*` variables everywhere; optional Tailwind classes like `bg-hc-surface` |
| @hackclub/css-base | Phantom Sans and Zarathustra fonts, element defaults, prose styles | Readable guide pages with no extra CSS |
| @hackclub/components | Lit web components | `hc-nav` and `hc-footer` for site chrome, `hc-card` for guide cards, `hc-input` for search, `hc-prose`, `hc-callout` and `hc-code` inside guides, `hc-theme-toggle` for dark mode |
| @hackclub/theme | All of the above in one install, plus a CDN bundle | Simplest option: one install |

- Icons come from icons.hackclub.com through `hc-icon`.
- The fonts are Hack Club’s brand typefaces and are not MIT licensed, so load them from the package rather than copying the files into the repo.
- Live examples of every component: design.hackclub.com.

**Layout: Orchard-style sidebar, Hack Club theme look.** Take the page structure from Hack Club Orchard’s docs and dress it in hackclub/theme colors and fonts.

- **Left sidebar:** the site title on top, a filter box you can jump to with `/`, then collapsible groups. Orchard does this by overriding Starlight’s Sidebar component (Sidebar.astro plus a SidebarGroup component) and remembering which groups are open as you move between pages.
- **Sidebar groups for guides:** Start here, then By topic (Web, Games, Hardware, CAD, PCB, AI, Command line), By YSWS (one entry per program, ended ones folded away), and Contribute. Starlight can build these groups from folders automatically.
- **Right sidebar:** the “on this page” outline, plus a small card with the guide’s difficulty, time, YSWS, last-checked date and an “edit this page” link.
- **Top of each guide:** breadcrumbs (Guides, topic, guide), title, and badges.
- **Library home and YSWS pages:** a wide grid of `hc-card` guide cards with the Svelte filter bar above, instead of the docs layout.
- **Mobile:** the sidebar becomes a menu, as Starlight does by default.

Orchard’s code is AGPL-3.0, and its trademark policy covers the Orchard name and logo. Rebuild the layout from Starlight’s own overrides rather than copying Orchard’s files, unless you are fine with the guides site being AGPL too. The Orchard dashboard’s collapsible, resizable sidebar (a SvelteKit component) is a nice extra for later, but a guides site doesn’t need it.

**Look (Dec 17 2026).** The first try was a “maker’s notebook” (dotted paper, taped index cards, handwriting). It read as made by AI, because the decoration did the work. The look now follows the three guide sites Hack Club already runs:

- **guides.hackclub.com:** a red hero and a grid of cards, but the cards show only text, so nothing stands out.
- **workshops.hackclub.com:** a plain white top with a red title, a “start here” row, then one section per topic with a heading, one line about it and a grid of cards with a screenshot. A guide page has a colored band with the title and author, an “Edit this page” button and a “share what you made” box at the end.
- **jams.hackclub.com:** a big search, filters for topic, level and time, a count (“12 jams found”), three big starter cards, then a grid of pictures and titles. A jam page has a breadcrumb, slides and video tabs, and a “you finished the jam” card.

What our site takes from them:

- **Home, no sidebar:** a red “Hack Club Guides” title and one line about the site, a big search, plain-word filter rows (topic, level, time) and selects for language, program and sort. With no filter: a “New here?” box with three beginner guides, then one section per topic with a heading, one line about the topic and picture cards, then the YSWS programs with a status dot. With a filter: “N guides found” and one grid.
- **Cards:** the guide’s picture on top (16:10), then a bold title, one line about it and a quiet line of facts (“Beginner · 1 hour · for Hackpad”). Guides without a picture show no empty box.
- **Guide pages keep the sidebar:** a breadcrumb back to the topic, the title, one line about it, the author with the facts as small pills, an “Edit this guide” button, the guide’s picture, and at the end a card to share what you built in #ship or improve the guide.
- **Type and color:** Phantom Sans everywhere with bold headings, Hack Club red for the title, links and the chosen filter. White in light mode, ink in dark mode. No gradients, no tilt, no handwriting.

**Sidebar structure.** Start here (All guides, Beginner guides, Write a guide), then Guides by topic, one small heading per topic, then YSWS programs with a green dot while a program runs. The topic groups and program dots are built from each page’s front matter, so a new guide lands in the right place without touching the config.

## Content migration: which guides to pull in

Move content in waves, so the site is useful after the first PR and nothing waits on the full 184 workshops. Every guide that came from a YSWS gets a `ysws` field, so it can be sorted by program.

1. **Wave 1, jams (33 items + 22 guide links):** already Markdown with difficulty and keywords. Copy jams/singles and jams/batches; skip jams/broken. Turn the data.json entries into short guide pages.
2. **Wave 2, YSWS guides:** one page per program listing its guides, plus the guides themselves where the authors agree to a copy, so a guide survives when the program site goes down. Already known from jams’ list: Blueprint (hackpad, mouse, split keyboard, blinky, MIDI, flight controller), Hermes, Pathfinder, Solder, Highway, Riceathon, Easel, Athena, Waveform and Daydream. Named in the thread: static, 555 timer, Resolution, bakebuild. Programs with public repos to check for guides: hackpad, infill, swirl, smelt (Svelte), shrink, twisted (it has a separate docs repo), the-carnival, hacky-holidays, shipfinity, advent.
3. **Wave 3, workshops (184):** move all 184 from hackclub/hackclub/workshops with a script that keeps name, description, author, image and translations and sets type: workshop. Add topic and difficulty by hand in batches by topic. Set last\_checked only on workshops someone actually ran; the rest start as “needs a check”, and the 109 that use repl.it or Replit get a note to swap in a current editor.

For the list of programs, hackclub.com/programs now replaces the old ysws.hackclub.com catalog and links an Events API and RSS feed. If that API lists ended programs, the site could pull program names and dates from it instead of keeping its own list.

Keep a migration checklist in the repo (one row per guide: source, moved, checked, owner) so others can pick up a row and PR it.

## Easy PR and submission flow

One folder per guide, one shared frontmatter, and CI that tells a first-time contributor exactly what is wrong. That answers Chika’s “make it easier to submit” point.

**Folder layout:** `src/content/guides/<slug>/index.md` (or `.mdx`), with images next to it; `src/content/ysws/<program>.md` holds one short page per program (name, dates, status, link, Slack channel).

**Frontmatter (one schema for every guide, checked by Astro’s content collection):**

```markdown
---
title: Make Your Own Macropad
description: Design and build a 3-key macropad
type: guide            # guide | jam | batch | workshop | link
author: github-username
ysws: blueprint        # program slug, or leave out
topics: [hardware, pcb]
languages: [kicad]     # programming languages or tools
difficulty: beginner   # beginner | intermediate | advanced
time: 2 hours
last_checked: 2026-12-16
thumbnail: ./cover.png
---
```

**Ways in, easiest first:**

- **Link-only submission:** a GitHub issue form (title, link, topic, difficulty). A maintainer or a bot turns it into a `type: link` file. No Git needed.
- **Template PR:** a `TEMPLATE.md`, a PR template with a short checklist, and a “Add a guide” button that opens GitHub’s web editor on a new file.
- **Full guide PR:** the same folder flow jams uses today, documented in one CONTRIBUTING.md.

**CI checks on every PR (GitHub Actions, extending jams’ lint, format and build):**

- Frontmatter matches the schema (required fields, allowed values).
- Slug is unique and matches the folder name.
- Every image has alt text (the old workshop rule).
- Links resolve (a scheduled link check too, not only on PRs).
- The site builds, with a preview deploy per PR so reviewers can click through.

## Freshness and outdated marking

Every guide carries a `last_checked` date, and the site labels anything not checked in 12 months, so readers see the risk Chika described (Svelte guides from 2 years ago no longer work) before they start.

- **Fresh:** checked within 12 months. No badge.
- **Needs a check:** over 12 months, or a scheduled link check failed. Yellow badge and a “Report a problem” link that opens a prefilled issue.
- **Outdated:** someone confirmed it breaks. Red badge, hidden from the front page and search by default, still reachable by link.
- **Archived:** kept only for history, with a pointer to a newer guide.

A monthly GitHub Action opens one issue listing guides that crossed 12 months, so checking guides becomes a list people can pick from. Bumping `last_checked` in a small PR is a good first contribution.

## Discovery: skill level, language, hardware and CAD

The thread’s biggest complaint was that nobody finds the guides, so discovery is half the work: filters on the site and signposts off it.

**On the site:**

- One filter and sort bar (a Svelte island) over all guides: YSWS program, difficulty, topic (web, games, hardware, CAD, PCB, AI, command line), language or tool, and type. Filters live in the address (`?ysws=blueprint&difficulty=beginner`), so a filtered list can be shared in Slack.
- Sort by newest, recently checked, shortest time, or program.
- A page per YSWS program (`/ysws/<program>`) listing all its guides, marked ongoing or ended, so a program’s guides stay together after it ends.
- A “Start here” row for complete beginners, picked by hand.
- Search over title, description and topics with Pagefind.
- A JSON feed (`/api/guides.json`) built from the frontmatter at build time, so bots, toolbox and program sites can list guides. That covers eps’s “an API” idea at almost no cost.

**Off the site:**

- Ask HQ to link it from hackclub.com and toolbox.hackclub.com (Kavya found the old sites only through toolbox).
- Mention it in the #welcome-to-hack-club and #help answers people already give (several replies this month list all three sites).
- Offer program organizers a “put your guide here when your program ends” step, so finished programs feed the library.
- Hardware and easy CAD: Tanuki, jazil and crabby605 offered to write them. A hardware track with bakebuild-style CAD guides is a good first content push once the site is up.

## First milestone PR

Ship a working Astro site on a free address with the jams content, YSWS sorting and the Hack Club look, then show it in the #meta thread and to eps.

- [ ] Ask eps where the repo should live (your repo now and transfer later, or a PR replacing hackclub/guides)
- [ ] Set up Astro with Starlight and the Svelte integration, and load @hackclub/theme tokens and fonts as Starlight’s custom CSS
- [ ] Build the Orchard-style layout with Starlight overrides: sidebar with `/` filter and collapsible groups, right-hand guide info card, breadcrumbs
- [ ] Write the content collection schema (guides and ysws) in `src/content.config.ts`
- [ ] Move the 26 jams and 7 batches into `src/content/docs/guides`, and turn the 22 data.json links into `type: link` guides with their `ysws` field filled in
- [ ] Add YSWS pages for the programs in that list (Blueprint, Hermes, Highway, Riceathon and the rest)
- [ ] Build the library home: `hc-card` grid with the Svelte filter and sort bar (YSWS, difficulty, topic)
- [ ] Add CONTRIBUTING.md, a guide template, a PR template and an issue form for link submissions
- [ ] Set up CI (build, link check, alt text) and deploy previews on Vercel or GitHub Pages
- [ ] Write the redirect map for jams.hackclub.com for HQ to use later

Split with your friend: one person does the Starlight setup, Orchard-style layout and filter bar; the other moves content, writes the schema, YSWS pages, templates and CI. Workshops, Pagefind search and outdated badges come in milestone 2.

## Images and the Hack Club CDN

Guide images go on cdn.hackclub.com, not in the repo. Contributors just drop images next to their guide and link them normally (`![step 3](./step-3.png)`), and a script moves them to the CDN after the PR is merged.

**What scripts/upload-images.mjs does** (Node 22, no packages needed):

1. Scans `src/content/**/*.md(x)` for `![](...)`, `<img src>` and `thumbnail:` in frontmatter.
2. Uploads local images in batches of up to 40 with `POST /api/v4/uploads`. Partial failures are listed at the end and the run fails, so nothing is lost silently.
3. With `--remote`, copies external images and old `cdn.hackclub.com/rescue?url=` links (common in workshops) with `POST /api/v4/upload_from_url`.
4. Rewrites each link to the returned `https://cdn.hackclub.com/<id>/<file>` URL and deletes the local copy (`--keep-local` keeps it).
5. Keeps `.cdn-manifest.json` (file hash or source URL to CDN URL), so the same image is never uploaded twice.
6. Checks `GET /api/v4/me` first and prints storage used, and retries on 429 or 5xx. `--dry-run` lists what would change and needs no key.

**The API key:**

- Only ever read from the `CDN_API_KEY` environment variable. Locally: `export CDN_API_KEY=...` in your shell, never a tracked `.env`.
- In the repo it’s a GitHub Actions secret named `CDN_API_KEY`. Keys are shown once on cdn.hackclub.com/api\_keys, and `POST /api/v4/revoke` kills a leaked one.
- The workflow `.github/workflows/cdn-images.yml` runs on pushes to main that touch `src/content`, then commits the rewritten links as github-actions. It runs after merge, not on PRs, because GitHub doesn’t give secrets to PRs from forks.

**Things to settle:**

- The key is tied to your CDN account, so all guide images count against your quota (the API docs show 50 MiB unverified, 50 GiB verified as examples). Ask eps whether HQ wants an org-owned key for the repo instead.
- Thumbnails become URLs after upload, so the schema takes `thumbnail` as a string, not Astro’s local `image()` helper. Astro’s `<Image>` can still optimize them if cdn.hackclub.com is in `image.domains`.
- CI should fail a PR that adds an image over a few MB, so the CDN isn’t filled with raw phone photos.

## Pictures, videos, PDFs and slides

Old guides use every kind of media, and moving them should lose none of it. Today:

- **Workshops** (hackclub/hackclub): Markdown pictures and GIFs, many as old `cdn.hackclub.com/rescue?url=` links, YouTube `<iframe>` embeds (Sprig, PICO-8), YouTube links behind a thumbnail picture (Selenium), relative `img/` folders, and repl.it embeds that no longer work.
- **Jams** (hackclub/jams): a Figma slide deck for every jam (`presentation`, `presentationPlay`, `presentationPDF`), plus optional `video`, `poster` and `notes` fields. The jam page shows Slides and Video as tabs.

**What our guides will support:**

| Kind | How a guide writes it | What the site shows |
| --- | --- | --- |
| Picture or GIF | `![step 3](./step-3.png)` | Full-width, rounded, a caption from the alt text, click to zoom. Moved to the CDN by `upload-images.mjs`. |
| Video file | `<Video src="./demo.mp4" />` | A native player with a poster frame, no autoplay. Uploaded to the CDN like pictures, with a size limit. |
| YouTube or Vimeo | `<YouTube id="GEbDRR_cqJI" />` | A lazy embed: a thumbnail until it's clicked, then youtube-nocookie.com, so pages stay fast and private. |
| PDF | `<Pdf src="./slides.pdf" />` | Shown inline with a Download button, and a plain link on phones, where inline PDFs work badly. |
| Slides | `<Slides figma="..." pdf="..." />` | Figma, Google Slides or Canva in an embed, with Present, PDF and Open buttons, like the jam pages. |
| PowerPoint or Keynote | `<Slides pptx="./deck.pptx" />` | A Download button, plus a PDF copy made in CI (LibreOffice), so it can be read in the browser. |
| Code playgrounds | `<Embed src="https://sprig.hackclub.com/..." />` | Allowed hosts only (Sprig, CodePen, CodeSandbox, StackBlitz, Replit, Wokwi, Tinkercad, Onshape). Others become a link card. |
| 3D models | `<Model src="./case.stl" />` | A small STL or 3MF viewer for CAD and Hardware guides, loaded only when scrolled into view. |
| Files to download | `<Download src="./firmware.uf2" />` | A file card with name, size and type, for KiCad files, firmware and printables. |

**How it works:**

- Each component is a small Astro component in `src/components/media/`, exported once so guides can use them in `.mdx` without imports (Starlight's `components` option or an auto-import).
- Plain Markdown still works, and this part is built: a bare YouTube, Vimeo, video file, PDF, Google Slides or PowerPoint link on its own line becomes the matching embed (`src/lib/embeds.ts`), so contributors don't have to learn components. A path to a file in `public/`, like `/files/parts.pdf`, works too. PDFs are drawn page by page with pdf.js (an `<object>` viewer is useless on phones), `.stl` files get a three.js viewer, `.mp4` written like a picture becomes a looping clip, pictures in a row become a gallery, and every picture opens in a swipeable viewer (`src/scripts/media.ts`). Other project files get a download card. The components above come later, for the cases a bare link can't cover.
- `upload-images.mjs` grows into `upload-media.mjs`: it also uploads video, PDF, PPTX and model files, with size limits per kind (for example pictures 5 MB, PDFs 20 MB, video 50 MB). Bigger videos go to YouTube instead.
- The migration scripts map jam fields (`presentation`, `presentationPDF`, `video`) to the `<Slides>` and `<Video>` components, turn workshop `<iframe>`s into `<YouTube>` or `<Embed>`, and swap dead repl.it embeds for a note and a link.
- CI checks every embed host against the allow list and fails a guide that links a file that isn't there.
- Every embed has a text fallback (a link and a title), so the guide still works with scripts off, in search results and in the printable version.

**Things to settle:** whether CDN storage is fine for videos or they should always go to YouTube, and whether eps wants an org YouTube channel for guide videos.

## Development order

Each step is one small PR, so it can be reviewed and previewed on its own.

1. **Repo and stack:** agree with eps where the repo lives. Scaffold Astro + Starlight + Svelte, add `@hackclub/theme`, deploy to a free Vercel or GitHub Pages address with PR previews.
2. **Layout:** Starlight overrides for the Orchard-style sidebar with the `/` filter, Hack Club nav and footer, dark mode.
3. **Schema and template:** the frontmatter schema in `src/content.config.ts`, a guide template, CONTRIBUTING.md and the CI checks (build, lint, links, image size).
4. **Images:** add `upload-images.mjs`, the workflow and the `CDN_API_KEY` secret. Do this before moving content, so moved guides go straight to the CDN.
5. **Jams:** move the 26 jams and 7 batches, plus redirects from the old jams URLs.
6. **YSWS:** a page per program and the first YSWS guides, with `upload-images.mjs --remote` for their images.
7. **Library home:** the guide card grid and the Svelte filter and sort bar, with filters in the URL.
8. **Workshops:** a migration script for the 184 workshops, adding topic and difficulty, flagging the 109 repl.it ones, moving their images to the CDN.
9. **Media:** the `src/components/media/` embeds, the bare-link remark plugin and `upload-media.mjs`. Do this before moving workshops and jams, so their videos and slides move over in one go.
10. **Polish:** Pagefind search, outdated badges, `/api/guides.json`, the link submission form.

One way to split it with your friend: you take 1, 2, 7 and 9 (stack, UI and media embeds), they take 3, 4 and 5 (content and scripts), then you split YSWS and workshops by program.

## Open points

- [ ] **Chika’s work:** she said on Dec 15 she would work on a new guide site and a rebrand, and Sparkle may become a guide-making YSWS. Ask in the #meta thread before building, so there aren’t two new sites.
- [ ] **Repo and domain:** where the repo lives, and when HQ can point guides.hackclub.com at the new site. Until then it runs on a free address.
- [ ] **Events API:** check whether hackclub.com/api/v1 lists ended programs too; if it does, YSWS pages can pull names and dates from it.
- [ ] **Conduct, privacy, safeguarding pages:** stay on workshops.hackclub.com or move to hackclub.com.
- [ ] **Copying YSWS guides:** check with each program’s authors before copying their text in; otherwise link out and mark the link as checked.
- [ ] **Airtable data:** ask reemlifa or HQ what the guides.hackclub.com table holds, so nothing in it is lost.
- [ ] **Other people who offered to help:** Kavya (jolly kvg, beginner canvas), crabby605, Tanuki and jazil (hardware and CAD).
- [ ] **Slack channel:** I found no public channel named #hackclub-guides-development yet. It may be private or not made yet.

## Sources

- \#meta thread, read Dec 16 2026 (anonymous post, 50 upvotes)
- [hackclub/guides](https://github.com/hackclub/guides), [hackclub/workshops](https://github.com/hackclub/workshops), [hackclub/jams](https://github.com/hackclub/jams), [hackclub/hackclub](https://github.com/hackclub/hackclub), read Dec 16 2026
- [jams.hackclub.com/guides](https://jams.hackclub.com/guides), [guides.hackclub.com](https://guides.hackclub.com)
