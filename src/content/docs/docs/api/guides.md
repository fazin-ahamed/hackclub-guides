---
title: What a guide looks like
description: Every field of a guide in the guides API, what it means and what you get when it's empty.
---

Ok so let me guess, you opened `guides.json` and now you're staring at a wall of brackets? (me too the first time) No worries, it looks way worse than it is. It's just the same thing {{guideCount}} times, one block for each guide. So once you understand one of them, you understand all of them, and that's exactly what we do here.

## A real guide

Let's take a guide you might know already, Atari Breakout. This is everything the API knows about it:

```json title="/api/v1/guides/atari-breakout.json"
{{guide:atari-breakout}}
```

And yes, this one is real too, it updates by itself just like the numbers. You can also [open it yourself](/api/v1/guides/atari-breakout.json) in your browser.

See all those `null` and `[]`? That's how the API tells you "there's nothing here". You get `null` when there could be one thing, and `[]` when there could be a whole list. The field itself is always there, so your code never has to check if it exists, only if there's something in it.

Now let's go through all of it. I would advise you to read the first part, and then just come back for the others when you need them, it makes it a lot easier, considering this is a lot.

## The basics

With these basics you can already make a nice list of guides and build some cool projects:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `slug` | The short name of the guide, like `guides/atari-breakout`. | Never |
| `title` | The title you see on the site. | Never |
| `description` | One sentence about what you build. | `""` |
| `url` | The page of the guide, so this is what you link to. | Never |
| `markdown` | The address with the whole text of the guide. | `null` |
| `type` | What kind of guide it is. Most are `guide`, older ones can also be `workshop`, `jam` or `batch`. | Never |
| `external` | Only for guides on another site, more about that [below](#guides-on-another-site). | `null` |

You don't have to do anything special for the different types, they're all normal guides. The only one that's different is `link`, and we'll get to that one at the end, it has a special reason.

## What it's about

So you have your list, and now you want people to find something they like. That's what these are for:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `topics` | The topics, like `["Games", "Web"]`. The first one is the main one. | Never |
| `languages` | The languages and tools you use, like `["Python"]`. | `[]` |
| `tags` | Extra words for the search. | `[]` |
| `difficulty` | `beginner`, `intermediate` or `advanced`. | `null` |
| `time` | How long it takes, in the words of the author, like `"2-3 hours"`. | `null` |
| `minutes` | The same time, but as a number. | `null` |

Why is the time in there twice? Because your code can't sort "2-3 hours", but it can sort 120. So show `time` to people, and use `minutes` for sorting and filtering (and yes, we could only show `minutes` and let you guys calculate, but we wanted to make it easier). If the author gave a range, you get the lower number, so please don't be mad if it takes you longer, not our fault.

And if `languages` is empty, that's not a mistake. You don't need a programming language to 3D print something, or do you?

## Who made it

Crediting people is very important, so here's everyone who worked on it:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `authors` | The people who wrote it. Each one has a `name`, and often also a `github` username. | Never |
| `credits` | Everyone else who helped, with a `name`, what they did under `for`, and sometimes a `url`. | `[]` |
| `source` | Where the guide was first, if we moved it here. | `null` |
| `license` | The license, like `"MIT"`. | `null` |

Nobody put their name on a guide? Then you get Hack Club as the author, that's why `authors` is never empty.

Please be careful with `license`. `null` means that the guide doesn't say it, and `"none"` means that the original has no open license. In both cases you should ask the author before you copy the guide.

## The program it belongs to

Some guides are made for a YSWS, and then you get these two:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `ysws` | The slug of the program, like `sprig`. | `null` |
| `program` | The most important things about it: `slug`, `name`, `status`, `url`, `site`, `icon`, `logo`, `art` and `color`. | `null` |

So if you want to show the logo of the program next to a guide, you don't need a second request, it's already in there. Everything else about programs is in [Programs, topics and search](/docs/api/programs-and-topics/).

## Does it still work?

Guides get old, but we do try our best to maintain them. These three little friends tell you if somebody looked at a guide lately:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `lastChecked` | The day somebody last checked that it works, like `"2026-12-30"`. | `null` |
| `unverified` | `true` if nobody put a date there yet. | Never |
| `outdated` | `true` if the last check is more than a year ago. | Never |

You see `unverified: true` everywhere? Right now {{unverifiedGuideCount}} of our {{guideCount}} guides have it, so please don't hide them. It doesn't mean that the guide is broken, it only means that nobody wrote down a date. If you want to warn people, use `outdated` instead.

## Pictures

A list without pictures is boring, so you get two fields for them:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `thumbnail` | The picture the author added. | `null` |
| `cover` | The same picture, or one we drew if there is none. | Never |

Just use `cover`, then you always have something to show. You can put the address straight into your page, it's a full one.

## Showing it to a group

You want to run the guide at your club? Then look here, some guides come with everything you need for it:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `slides` | The slides to present. | `null` |
| `slidesSource` | The same slides, but you can copy and edit them. | `null` |
| `slidesPdf` | The slides as a PDF. | `null` |
| `notes` | Notes for the person presenting, or a sheet to hand out. | `null` |
| `poster` | A poster you can hang up before. | `null` |
| `video` | A video of the guide. | `null` |
| `parts` | For guides you do over a few meetings. Each part has its number under `part`, and its own six fields from above. | `[]` |

Only a few guides have these, so always check before you show a button for them. A "Slides" button that does nothing is not really great, is it?

## What comes after

And these are the last ones, promise:

| Field | What it is | When it's empty |
| --- | --- | --- |
| `translations` | The guide in other languages. Each one has a `locale`, like `pt-br`, and a `url`. | `[]` |
| `buildNext` | The slugs of the guides the author wants you to do next. | `[]` |
| `finish` | `true` if the guide ends with a "You built it" card. | Never |

You can see suggestions at the end of a guide, but `buildNext` is empty? Then the author didn't pick any, so the site picked them for you. Those aren't in the API, as they aren't really information we thought you'd need.

And `finish` is `false` for guides you mostly read, like a reference page. But some real projects have it on `false` too, so please only use it as a hint.

## Guides on another site

There's one more kind of guide, and it's the only one where you have to be careful. A guide can also just be a link to another site, then its `type` is `link`. We have {{linkCount}} of those right now, but somebody could add one tomorrow, so your code should be ready for it. This is what's different (I made this one up):

```json
{
  "slug": "guides/example-link",
  "title": "A guide on another site",
  "type": "link",
  "url": "https://workshops.hackclub.com/guides/example-link/",
  "markdown": null,
  "external": "https://example.com/guide",
  "difficulty": null,
  "time": null,
  "minutes": null,
  "finish": false
}
```

The guide isn't on our site, so please send people to `external` and not to `url`. That's also why there's no `markdown`, we don't have the text. And `difficulty`, `time` and `minutes` can be empty here, on all the other guides `difficulty` and `time` are always filled in.

If you want to be safe, this one line works for every guide:

```js
const link = guide.external ?? guide.url;
```

## What this doesn't cover

The API can tell you a lot about a guide, but not if it's a good one. For that you have to open it and build it yourself, but isn't that the interesting part?
