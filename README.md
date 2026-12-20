# Hack Club Guides

One library for every Hack Club guide, workshop, jam and YSWS guide, sortable by skill level, topic, language and program.

Built with [Astro](https://astro.build), [Starlight](https://starlight.astro.build) and [Svelte](https://svelte.dev), styled with Hack Club's colors and fonts from the [`@hackclub/tokens` and `@hackclub/css-base`](https://github.com/hackclub/theme) packages. (`@hackclub/theme` itself can't be installed from npm right now, because its dependencies were never published.) The plan behind it is in [docs/PLAN.md](docs/PLAN.md).

Live at [guides.dino.icu](https://guides.dino.icu). Every guide is also plain Markdown (add `.md` to its address), the whole site is mapped in [`/llms.txt`](https://guides.dino.icu/llms.txt), and there's a free JSON API with no key at [`/api/v1/`](https://guides.dino.icu/api/v1/index.json).

## Run it

```sh
npm ci
npm run dev      # http://localhost:4321
npm run check    # type and content errors
npm run build    # static site in dist/
```

Run `npm run check` and `npm run build` before you open a pull request. GitHub runs the build too. [Run it on your computer](src/content/docs/docs/website/run-it-locally.md) has the details, and what to do when the build fails.

## Add a guide

Add a Markdown file to `src/content/docs/guides/`. The fields at the top are checked when the site builds, so a missing field shows up as an error on your pull request. See [Write a guide](src/content/docs/docs/write/index.md).

Images go next to the guide, or are dragged into the pull request and pasted as the `github.com/user-attachments` link GitHub gives. After merge, `scripts/upload-images.mjs` (run by `.github/workflows/cdn-images.yml`) moves both kinds to cdn.hackclub.com and rewrites the links. It needs the `CDN_API_KEY` secret, never committed.

Start from a template: `npm run new-guide` asks a few questions and writes the file, and `.github/templates/` has the two templates it copies from. Keep a guide small: if you can't say what the reader ends up with in one sentence, it's probably two guides.

The docs live in `src/content/docs/docs/`:

- [Write a guide](src/content/docs/docs/write/index.md): templates, fields, formatting, pictures, videos and files, style, the checklist, and how to update a guide
- [Website](src/content/docs/docs/website.md): how the site is built, with a page each for running it, where the files live, the home page filters, programs, the sidebar and search, embeds, the API, adding a field and deploys
- [JSON API](src/content/docs/docs/api/index.md): every endpoint and field, recipes, and short tutorials for a search box, a daily bot and a workshop handout

## Guides moved from the old sites

Every guide from [workshops.hackclub.com](https://workshops.hackclub.com), [jams.hackclub.com](https://jams.hackclub.com) (jams, batches and its guide list) and [guides.hackclub.com](https://guides.hackclub.com) lives here now. `scripts/import-guides.mjs` moved them:

```sh
# clones of hackclub/hackclub (workshops/ only), hackclub/jams, plus guides.hackclub.com/api/guides saved as guides-api.json
node scripts/import-guides.mjs ../hcg-sources
```

- A guide that was on more than one site is kept once; the log lists each duplicate it dropped.
- Every moved guide keeps its authors and a link to where it first lived. Workshop text is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (code MIT), as in hackclub/hackclub, and those pages say so in their credits.
- Moved guides carry `imported: true`. Running the script again rewrites only those, so edit a moved guide by removing that line first.
- Topics and levels were guessed from each guide's title and description. Fix any that look wrong.
- Cover pictures that no longer load were left out (the topic icon shows instead). Translations were not moved yet.

## Where things are

- `src/content/docs/guides/` guides
- `src/content/docs/ysws/` one page per YSWS program
- `src/content.config.ts` the fields a guide can have
- `src/content/docs/docs/` the docs for writing guides, the website and the API, with their own sidebar in `src/lib/docs-nav.ts`
- `src/components/GuideLibrary.svelte` the search, filter and sort bar
- `src/overrides/` Starlight's sidebar (with the `/` filter), page title (with level, time and program), and the credits, video and slides (`MarkdownContent.astro`)
- `src/lib/embeds.ts` and `src/scripts/media.ts` turn a bare link or file path into a player, viewer or download card: video, audio, PDF, slides, 3D models, KiCad schematics, code sandboxes and more
- `src/lib/api.ts` and `src/pages/api/` the JSON API
- `src/route-data.ts` each page's share picture, structured data for search engines, and links to its Markdown and JSON copies
- `src/pages/[...slug].md.ts`, `llms.txt.ts`, `llms-full.txt.ts` and `robots.txt.ts` the Markdown copy of every page and the maps for programs that read the site
- `src/styles/hackclub.css` Starlight mapped onto Hack Club's tokens
- `src/components/Icon.astro` and `src/lib/icons.ts` the icons, from [Kubai Icons](https://icons.kubai.design) (MIT). Line icons for buttons and arrows, the full-colour ones for the credits. Add an icon to `src/lib/icons.ts` before using it.
- `public/icons/kubai/` the Kubai icons that replace Starlight's own (search, theme, menu, arrows). `npm run icons` writes them.
