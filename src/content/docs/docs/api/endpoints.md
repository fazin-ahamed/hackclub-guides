---
title: What you can get
description: Every address in the guides API and what each one returns.
---

Congrats, so you know what an API is now, and don't just need to nod along to your friend, but you still don't know how ours works and which address you actually need? No worries, there aren't that many! This page shows you every address, what you get back and which one is the best for your project.

All of them start with `https://workshops.hackclub.com`, and you can see them all in one place by opening [`/api/v1/index.json`](/api/v1/index.json), it's basically the menu of the API. Your code can read it too, so it can find every address by itself.

## Lists

You want everything at once? (me too) Then you need one of these:

| Address | What you get |
| --- | --- |
| [`/api/v1/guides.json`](/api/v1/guides.json) | Every guide, with everything we know about it. |
| [`/api/v1/programs.json`](/api/v1/programs.json) | Every YSWS program. |
| [`/api/v1/topics.json`](/api/v1/topics.json) | Every topic, like Web or Hardware. |
| [`/api/v1/search-index.json`](/api/v1/search-index.json) | Every guide, but only with the parts you need for a search box. Much smaller than `guides.json`. |
| [`/api/v1/catalog.json`](/api/v1/catalog.json) | The guides, programs, topics and stats, all in one big file. |
| [`/api/v1/stats.json`](/api/v1/stats.json) | Only the counts, like how many guides there are and how many of them are for beginners. |
| [`/api/v1/programs/status/running.json`](/api/v1/programs/status/running.json) | Only the programs that are running right now. Swap `running` for `upcoming` or `ended` to get the others. |

If you're wondering what YSWS means, it's short for "You Ship, We Ship". You build a project and ship it, and Hack Club ships you something back, so basically you just build a project and get rewards for building it (very great concept).

### What's inside a list

Let's say you open `guides.json`. The first thing you see looks like this:

```json
{
  "apiVersion": "{{apiVersion}}",
  "generatedAt": "{{generatedAt}}",
  "count": {{guideCount}},
  "guides": [ ... ]
}
```

The guides you asked for are all in the square brackets at the bottom. The lines above just tell you something about the list, so `generatedAt` is when the site was last built, and `count` is how many guides are in there. And then there's some more info you don't need to know right now.

The best part is that `programs.json` and `topics.json` look exactly the same, only `guides` turns into `programs` or `topics`. So once your code can read one list, it can read all of them.

### What's inside stats.json

But what if you don't need the guides at all, and just want to know how many there are? Then downloading the whole list would be a waste, and that's why we have `stats.json`. It leaves out the list and only gives you the counts:

```json
{
  "apiVersion": "{{apiVersion}}",
  "generatedAt": "{{generatedAt}}",
  "guideCount": {{guideCount}},
  "programCount": {{programCount}},
  "topicCount": {{topicCount}},
  "linkCount": {{linkCount}},
  "unverifiedGuideCount": {{unverifiedGuideCount}},
  "outdatedGuideCount": {{outdatedGuideCount}},
  "byType": { "guide": {{byType.guide}}, "workshop": {{byType.workshop}}, "jam": {{byType.jam}}, "batch": {{byType.batch}} },
  "byDifficulty": { "beginner": {{byDifficulty.beginner}}, "intermediate": {{byDifficulty.intermediate}}, "advanced": {{byDifficulty.advanced}} },
  "byProgramStatus": { "running": {{byProgramStatus.running}}, "ended": {{byProgramStatus.ended}}, "upcoming": {{byProgramStatus.upcoming}} }
}
```

These are the real counts by the way, they update by themselves, live on the site, cool right?

At the top you get the totals, like {{guideCount}} guides. The three lines at the bottom then split those totals up, so `byDifficulty` tells you that {{byDifficulty.beginner}} of the guides are for beginners. Sometimes the three difficulties add up to less than `guideCount`, and that's not a bug. Some guides are just a link to another page, and those don't need a difficulty.

And if you want both, the lists and the counts, then `catalog.json` is the one for you. It starts with the same counts, and all three lists come right after them. Great, right? APIs really are the greatest invention of all time.

### How big is each one?

With everything in it, `catalog.json` is also the biggest file, so please only download it if you really need all of it. `stats.json` is tiny, so you can call that one without thinking about it. For a search box I would advise you to use `search-index.json`, because it's less than half the size of `guides.json`. You can find the exact sizes in [How fresh is the data](/docs/api/how-fresh-is-the-data/), and it also shows you how to download less.

## One item

You only need one single guide, program or topic? Then just put its slug in the address:

| Address | Example |
| --- | --- |
| `/api/v1/guides/{slug}.json` | [`/api/v1/guides/atari-breakout.json`](/api/v1/guides/atari-breakout.json) |
| `/api/v1/programs/{slug}.json` | [`/api/v1/programs/sprig.json`](/api/v1/programs/sprig.json) |
| `/api/v1/topics/{slug}.json` | [`/api/v1/topics/hardware.json`](/api/v1/topics/hardware.json) |

A slug is just the short name of something in its web address, and each kind has its own:

- **Guides:** in the lists it looks like `guides/atari-breakout`. Leave out the `guides/` when you put it in the address.
- **Programs:** it's just the name, like `sprig`. If a guide belongs to a program, you can find it there under `ysws`.
- **Topics:** it's the name in small letters, so `Hardware` is `hardware` and `CAD` is `cad`.

You don't know the slug? Then open the list, for example `guides.json`, and look for the title. Or let your code do the searching, [Filtering and sorting recipes](/docs/api/recipes/#words-in-the-title-description-or-tags) has something for that.

## The guides of one program or topic

You only want the guides for Sprig, or everything about hardware? You could download all the guides and filter them yourself, but we already did that for you:

| Address | Example |
| --- | --- |
| `/api/v1/guides/by-program/{slug}.json` | [`/api/v1/guides/by-program/sprig.json`](/api/v1/guides/by-program/sprig.json) |
| `/api/v1/guides/by-topic/{slug}.json` | [`/api/v1/guides/by-topic/hardware.json`](/api/v1/guides/by-topic/hardware.json) |

You get a normal list back, just like the ones above.

You got an empty list with a `count` of 0? Then the program exists, but it has no guides here yet. You got a 404? Then there's most likely a typo in the slug.

One more thing, a guide can have more than one topic, and then it shows up in the list of each one. So please don't add up all the topics to count the guides, you would get way too many and duplicates, and filtering them wouldn't be a great experience, trust me, we made the same mistake.

## The text of a guide

You don't just want to know about a guide, you want the whole text, for some reason? Sure! Every guide has an address under `markdown`, and there you get all of it as plain text. It's just the normal address of the guide with `.md` at the end, like [`/guides/atari-breakout.md`](/guides/atari-breakout.md). Great if you want to read guides in your terminal, or give one to an AI to do agentic stuff with.

You want to show the text on your own site? Then please look at the `license` of the guide first, and always say who wrote it. Crediting the people who make guides is important, so please do it.

## Which one to use

Still not sure which one you want to use? Then just look for your project here:

- **Show or filter guides:** `guides.json`
- **Build a search box:** `search-index.json`, because it loads faster.
- **Show one guide:** `guides/{slug}.json`
- **Get the text of a guide:** the address under `markdown`
- **Build a dashboard:** `catalog.json`, so you only have to download one file instead of three.
- **Check if something is new:** `stats.json`. Look at it first, and only download the big files if something changed.

## Older addresses

You found `/api/guides.json`, `/api/programs.json` or `/api/topics.json` somewhere? Those are from before version 1. They still work, but they give you less information, so if you're building something new, please use the ones with `/api/v1/`. Each old file tells you where the new one is, just look for `newer`.

You're wondering why we don't just redirect them? The new files look a bit different inside, so a redirect could break old projects that still use them.

## What this doesn't cover

You tried to add something like `?topic=web` to the address? Yeah, sorry, but that doesn't do anything, you just get the same file again. You have to filter in your own code, you're a Hack Clubber after all.
