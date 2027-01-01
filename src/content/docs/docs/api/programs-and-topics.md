---
title: Programs, topics and search
description: What programs, topics and the search index look like in the guides API, and when to use them.
---

So you know what a guide looks like now, and that's the biggest part done! But maybe you want to put the logo of a program next to its guides, or let people pick a topic, or build a search box. The guides alone aren't enough for that, so we have three more things for you. Don't worry, they're a lot smaller, and they all work the same way.

## Programs

A program is a YSWS, so you build something, ship it, and Hack Club sends you something back. We have {{programCount}} of them, and you find them all in [`programs.json`](/api/v1/programs.json). This is what one looks like, and like always it's the real one:

```json title="/api/v1/programs/sprig.json"
{{program:sprig}}
```

I shortened the list of guides at the end, you get all of them of course. And here's what everything means:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `slug` | The short name you use in addresses. | Never |
| `name` | The name people know it by. | Never |
| `description` | What you build there, in one sentence. | `""` |
| `status` | `running`, `upcoming` or `ended`. | Never |
| `url` | The page of the program on our site. | Never |
| `site` | Its own website. | `null` |
| `icon` and `logo` | The pictures of the program. | `null` |
| `art` | Who made these pictures. | `null` |
| `color` | The color of the program. | Never |
| `submit` | Where you hand in your project. | `null` |
| `help` | The Slack channel where you can ask for help, with its name under `channel` and a link under `url`. | `null` |
| `guideCount` | How many guides we have for it. | `0` |
| `guideSlugs` | The slugs of those guides. | `[]` |

### Show a program

If you show the icon or the logo, please put the `color` behind it. Some logos are white, and a white logo on a white page is basically invisible. And not every program has a logo, so if it's `null`, just write the name instead.

You want a button for `submit` or `help` too? You can do that, but almost no program has filled them in yet, so check first if there's something in there.

### Get its guides

You could take every slug from `guideSlugs` and look for it in `guides.json`, but that's a lot of work for nothing. Just open `/api/v1/guides/by-program/sprig.json` and you get all the guides of Sprig, with everything in them. That also works for every other program, you only have to swap the slug.

You got a running program with no guides at all? That's not a bug, some programs keep their guides on their own site, and some just don't have any. So check `guideCount` before you show an empty list.

### Only the running ones

Most programs are already over, {{byProgramStatus.ended}} of them to be exact. Their guides are still great, but you can't get anything for them anymore, so you probably don't want to send people there. That's why the running ones always come first in the list. And if you only want those, there's an extra file for it: [`/api/v1/programs/status/running.json`](/api/v1/programs/status/running.json).

You found one with the wrong status? Please help us fix it, [Programs](/docs/website/programs/) explains how.

## Topics

Topics are what you see at the top of the home page, like Web or Games. There are only {{topicCount}} of them, and they're in [`topics.json`](/api/v1/topics.json):

```json title="/api/v1/topics/hardware.json"
{{topic:hardware}}
```

You already know all of these fields from the programs, they mean the same thing here. Only `url` is a bit different, because a topic has no page of its own. It opens our home page with that topic already picked.

They come in the same order as on the home page, so you can just make a button for each one and you're done. And if somebody clicks on it, you get the guides the same way as before, from `/api/v1/guides/by-topic/hardware.json`.

## Search index

Now the last one. For a search box you need all the guides, because you never know what somebody is looking for. But `guides.json` is big, and nobody wants to wait for a search box. So we made [`search-index.json`](/api/v1/search-index.json), it has the same guides, but only the parts you can search or show in a result.

Remember how long Atari Breakout was on the last page? This is all that's left of it:

```json
{{search:atari-breakout}}
```

There's only one thing in here that's really different. `program` only has the `slug` and the `name` now, so somebody can type "Sprig" and find the guides for it.

You need something that isn't in there, like the picture? Then you have to use `guides.json` after all. And if you want to build the search box right now, [Build a search box](/docs/api/build-a-search-box/) does the whole thing with you, step by step.

## What this doesn't cover

The search on our own site can do more than this. It also looks inside the text of every guide, and it puts the best results first. You don't get that from the API, you only get the data, so the clever part is up to you.
