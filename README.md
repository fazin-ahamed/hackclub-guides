# Hack Club Guides

One library for every Hack Club guide, workshop, jam and YSWS guide, sortable by skill level, topic, language and program.

Built with [Astro](https://astro.build), [Starlight](https://starlight.astro.build) and [Svelte](https://svelte.dev), styled with Hack Club's colors and fonts from the [`@hackclub/tokens` and `@hackclub/css-base`](https://github.com/hackclub/theme) packages. (`@hackclub/theme` itself can't be installed from npm right now, because its dependencies were never published.) The plan behind it is in [docs/PLAN.md](docs/PLAN.md).

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Add a guide

Add a Markdown file to `src/content/docs/guides/`. The fields at the top are checked when the site builds, so a missing field shows up as an error on your pull request. See [Write a guide](src/content/docs/contribute.md).

Images go next to the guide. After merge, `scripts/upload-images.mjs` moves them to cdn.hackclub.com (it needs the `CDN_API_KEY` secret, never committed).

## Where things are

- `src/content/docs/guides/` guides
- `src/content/docs/ysws/` one page per YSWS program
- `src/content.config.ts` the fields a guide can have
- `src/components/GuideLibrary.svelte` the search, filter and sort bar
- `src/overrides/` Starlight's sidebar (with the `/` filter) and page title (with level, time and program)
- `src/styles/hackclub.css` Starlight mapped onto Hack Club's tokens
- `src/components/Icon.astro` and `src/lib/icons.ts` the icons, from [Kubai Icons](https://icons.kubai.design) (MIT). Line icons for buttons and arrows, the full-colour ones for the credits. Add an icon to `src/lib/icons.ts` before using it.
- `public/icons/kubai/` the Kubai icons that replace Starlight's own (search, theme, menu, arrows). `npm run icons` writes them.
