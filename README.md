# Hack Club Workshops

Say you want to make something and you have no idea where to start. Hack Club has hundreds of guides for exactly that, but they used to live on three different sites, plus a pile of GitHub repos. So you'd search one, miss the good one on another, and give up.

This is the fix: one library for every Hack Club guide, workshop, jam and YSWS guide. You can sort it by skill level, topic, language and program, so you can ask for "a beginner Python guide that takes under an hour" and actually get one.

It's live at [guides.dino.icu](https://guides.dino.icu) for now, and it's moving to [workshops.hackclub.com](https://workshops.hackclub.com). It used to be called Hack Club Guides.

## Where the guides came from

Every guide from [workshops.hackclub.com](https://workshops.hackclub.com), [jams.hackclub.com](https://jams.hackclub.com) and [guides.hackclub.com](https://guides.hackclub.com) is here now. But those three sites weren't the whole picture. Lots of guides only lived on the pages and repos of individual YSWS programs, so we scraped those too and brought them into the same library.

Each guide keeps its authors and a link to where it first lived, and workshop text stays [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), like in the original repo.

Some topics and levels were guessed from titles and descriptions, so a few are probably wrong. If you spot one, fix it. That's a good first pull request.

## Run it

```sh
git clone https://github.com/fazin-ahamed/hackclub-guides.git
cd hackclub-guides
npm ci
npm run dev
```

Open `http://localhost:4321`. Before a pull request, run `npm run check`, `npm run build` and `npm test`, because GitHub runs the same three and it's nicer to find out on your own computer.

## Write a guide

A guide is one Markdown file in `src/content/docs/guides/`. The quickest way to start is:

```sh
npm run new-guide
```

It asks a few questions and writes the file for you. The fields at the top are checked when the site builds, so a missing one shows up as an error on your pull request and not as a broken page.

One tip: keep it small. If you can't say what the reader ends up with in one sentence, it's probably two guides.

## Docs

The docs live in this repo too, in `src/content/docs/docs/`:

- [Write a guide](src/content/docs/docs/write/index.md) for templates, fields, pictures, style and the checklist
- [Website](src/content/docs/docs/website.md) for how the site is built and how to change it
- [JSON API](src/content/docs/docs/api/index.md) for getting the guides as data, free and with no key

Every page on the site also has a plain Markdown copy (add `.md` to its address), and [`/llms.txt`](https://guides.dino.icu/llms.txt) maps the whole site for programs that read it.

## Built with

[Next.js](https://nextjs.org) and [Pagefind](https://pagefind.app), with a layout that started from [Starlight](https://starlight.astro.build), styled with Hack Club's colors and fonts from [`@hackclub/tokens` and `@hackclub/css-base`](https://github.com/hackclub/theme). The icons are [Kubai Icons](https://icons.kubai.design) (MIT). The old plan for the project is in [docs/PLAN.md](docs/PLAN.md).
