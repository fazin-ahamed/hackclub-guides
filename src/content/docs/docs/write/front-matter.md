---
title: Front matter
description: All the lines at the top of a guide, what you put in them, and what happens if you forget one.
---

So you opened a guide file and there's this weird block at the top between two `---` lines? That's the front matter (sounds like something from a physics lesson, I know). Nobody who reads your guide ever sees it like that, but our site needs it, because that's how it knows what your guide is called, where it belongs and how long it takes.

You made your file with [the script](/docs/write/#with-the-script)? Great, then it's already filled in and you can just look up here what you want to change. And if you do it by hand, then copy this and put your own stuff in:

```md
---
title: "Make a weather station"
description: "Read temperature with an ESP32 and show it on a web page."
type: guide
authors:
  - name: "Orpheus"
    github: "orpheus"
ysws: forge
topics: ["Hardware", "Web"]
languages: ["C++", "Arduino"]
difficulty: beginner
time: "2 hours"
last_checked: 2026-12-18
---
```

I would advise you to always put your text in quotes, even when it also works without them. One `:` in your title is enough to break the whole file, and then you sit there for an hour and search for it (trust me).

## The ones you need

Without these four the site doesn't build, so please don't forget them:

| Field | What you put in | Example |
| --- | --- | --- |
| `title` | The name of your guide, up to 120 characters. | `"Make a weather station"` |
| `topics` | What it's about, like Web, Games or Hardware. [Here are all of them](https://github.com/fazin-ahamed/hackclub-guides/blob/main/src/lib/topics.ts). The first one is the most important, because that's where your guide shows up in the sidebar. | `["Hardware", "Web"]` |
| `difficulty` | `beginner`, `intermediate` or `advanced`, and nothing else. | `beginner` |
| `time` | How long a beginner needs for it, with minutes or hours behind it. | `"45 minutes"`, `"2-3 hours"` |

You don't know what to write for the last two? Then please check out [Difficulty and time](/docs/write/difficulty-and-time/).

And please look twice at how you spell your topic. The site doesn't complain about `Hardwear`, it just makes a new gray topic on our home page that only has your guide in it (at least it's easy to find then).

## The ones you should add too

The site also builds without these, but your guide looks a bit sad then:

| Field | What you put in | Without it |
| --- | --- | --- |
| `description` | One sentence about what people make, up to 200 characters. | Your card has no text, so nobody knows why they should click on it. |
| `authors` | Everybody who wrote it, with a `name` and a `github` name. | It says that Hack Club wrote it, and you get nothing for all your work. |
| `last_checked` | The day when you last did the guide yourself and it worked, like `2026-12-18`. | Nobody knows if it still works, and it's at the very end when people sort by "Recently checked". Is the date older than a year? Then people see a note that some steps could be old. |
| `languages` | The languages and tools people use in it, like `["Python"]`. | Nobody finds it when they filter by language. |
| `ysws` | The program it belongs to. That's the name of its file in `src/content/docs/ysws/`, without `.mdx`. | It doesn't show up on the page of your program. |

## The ones you can add

You don't need any of these, so just pick what fits your guide.

### So people find it

| Field | What it does | Example |
| --- | --- | --- |
| `tags` | More words people can find it with when they search. | `["version control", "pcb"]` |
| `category` | The group inside your topic. You leave it out? Then the site guesses it from your title. [All groups](https://github.com/fazin-ahamed/hackclub-guides/blob/main/src/lib/categories.ts). | `"Raspberry Pi"` |
| `order` | You wrote a series? Then this is the number of the part. | `2` |
| `thumbnail` | The picture on your card. Without one you get a drawing in the color of your topic. | `"https://cdn.hackclub.com/…"` |
| `build_next` | Up to three guides people should build after yours. You leave it out? Then the site picks some. | `["dodge", "pico-8-maze"]` |
| `finish` | Put `false` here to turn off the "You built it" card at the end. | `false` |

### Videos and slides

You want to show your guide in your club and made slides for it? Then put them here, and they show up above your guide, so you don't have to search for them while everybody is waiting.

| Field | What it does | Example |
| --- | --- | --- |
| `video` | A video from YouTube, or the link to an `.mp4`, `.webm` or `.mov` file. | `"https://youtu.be/…"` |
| `slides` | Your slides from Google Slides, Figma, Canva, Pitch or Slides.com, a PowerPoint file, or the embed link from OneDrive or SharePoint. Everything else only gets a link. | `"https://docs.google.com/presentation/…"` |
| `slides_source` | The same slides, but where others can copy and change them. | `"https://www.figma.com/file/…"` |
| `slides_pdf` | The slides as a PDF, because school wifi loves to block things. | `"https://cdn.hackclub.com/…"` |
| `notes` | Your notes for the talk, or a sheet you hand out. | `"https://cdn.hackclub.com/…"` |
| `poster` | A poster you can hang up before it starts. | `"https://cdn.hackclub.com/…"` |
| `parts` | Slides, notes and a video for every part. `part: 2` belongs to the heading `## Part 2: …`. | `[{ part: 1, slides: "https://…" }]` |

### Who made it

| Field | What it does | Example |
| --- | --- | --- |
| `credits` | Everybody else who helped you, like for the photos or for testing it. | `[{ name: "Orpheus", for: "the photos" }]` |
| `license` | What others can do with your guide, like `"MIT"`. You leave it out? Then people have to ask you before they copy it. | `"MIT"` |
| `source` | Where the guide was before, if it moved here from another site. | `"https://workshops.hackclub.com/…"` |
| `changed` | Only for guides that moved here. `improved` if you fixed or added something, `rewritten` if most of the text is new. | `improved` |
| `imported` | Only for guides that moved here. You don't need it for your own one. | `true` |

You want to bring a guide here that somebody else wrote? Then `license` has to be the one from the original, and if it doesn't have one, write `none`. And please ask the person first, it's still their work.

Most of this ends up in a little box under your guide, so everybody who helped also gets seen.

## Your guide is on another site?

Then you only need `type: link` and a `url` with the address of your guide. It gets a card like all the others, and when people click on it, they land on your site. Please still add `topics`, `difficulty` and `time`, otherwise nobody finds it with the filters.

## What the build checks

Before your guide goes live, the site gets built once, and that fails if:

- one of the four fields you need is missing (a link guide only needs its `title` and its `url`),
- the `url` of a link guide doesn't start with `https://` or `http://`,
- your `ysws` or one of the guides in `build_next` doesn't exist,
- you put something in a field that doesn't belong there, like `difficulty: easy`.

But no worries, it tells you which file it is and what you have to change, so it's usually fixed in a minute.
