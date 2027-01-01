---
title: Versions, OpenAPI and licences
description: What we promise not to change in the API, types for TypeScript, and what you're allowed to do with the guides.
---

Your bot works perfectly for months, and one morning it's broken, because somebody renamed a field in the API. Sounds horrible, right? So on this page we promise you that this won't happen here. After that we get you a little helper for TypeScript (the best language), and at the end we look at what you're allowed to do with the guides (boring, I know, but it's important legal stuff).

## What can change?

Do you remember the `/v1/` in every address? That's the version of the API. Right now we're at `{{apiVersion}}`, and you find that number in every answer too, under `apiVersion`.

As long as there's a `v1` in the address, we only add things. So one day there might be a new field or a completely new address, and your code can just ignore it. But everything that's already there stays, with the same name and the same meaning. If we ever have to rename or delete something, it gets a new address with `/v2/` in it.

What's inside the fields changes all the time of course, that's the whole point of the API. Guides get added, programs end, and a field that's `null` today can have something in it tomorrow. So please don't build something that only works with exactly {{guideCount}} guides.

You found an address without the `v1`, like `/api/guides.json`? That one is older and gives you less. It still works, but please use the new ones for everything you build now. It only exists for the really old programs that still use the old API.

## Types for TypeScript

You don't use TypeScript (for some weird reason)? Then just skip this part, you're not missing anything (except learning TypeScript).

If you do, this one is really nice. We have a file that describes the whole API, so every address and every field: [`openapi.json`](/api/v1/openapi.json). It's written in a format called OpenAPI, and lots of tools can read it. One of them turns it into types for you, so you don't have to write them yourself:

```sh
npx openapi-typescript https://workshops.hackclub.com/api/v1/openapi.json -o guides-api.d.ts
```

It asks you if it's allowed to install something first, so say yes. Then you have a new file called `guides-api.d.ts`, and you can use the types in there like this:

```ts title="quick.ts"
import type { components } from './guides-api';

type Guide = components['schemas']['Guide'];

const res = await fetch('https://workshops.hackclub.com/api/v1/guides.json');
const { guides } = (await res.json()) as { guides: Guide[] };

const quick = guides.filter((g) => g.minutes !== null && g.minutes <= 30);
console.log(quick.length);
```

Now your editor knows every field. Type `g.` in [VS Code](https://code.visualstudio.com) and it shows you all of them, so you can't get a name wrong anymore.

And it gets even better. Delete the `g.minutes !== null &&` and see what happens. You get a red line that says `'g.minutes' is possibly 'null'`. That's exactly the trap with the [empty fields](/docs/api/tips/#empty-fields), and now your editor finds it before you even start the program. Cool, right?

## Can you reuse a guide?

You can always show the title of a guide and link to it, you don't have to ask anybody for that. Please use the `url` for the link, so people find the original.

But maybe you want to copy the text or the pictures to your own site. Then the guide still belongs to the person who wrote it, and they decide what you can do with it. You find that under `license`:

| `license` | What you can do |
| --- | --- |
| `"CC BY-SA 4.0"` | You can copy it and change it. Say who wrote it and what you changed, link to the license, and put your version under the same one. |
| `"MIT"` | You can do almost everything with it, but the license text has to stay with it. |
| `"CC BY-SA 4.0, code MIT"` | The first one is for the text, and the second one is for the code. |
| `"none"` | The original has no open license, so ask the author first. |
| `null` | The guide doesn't say it, so ask here too. |

Who do you have to ask? Look at `authors`, a lot of them have their GitHub name in there. And if you copy a guide, please write these names down on your page, and the ones from `credits` too. You would want that for your own guide as well, wouldn't you?

This is only the short version, and we're no lawyers. If it's about something big, please read the license itself.

## What this doesn't cover

We can't promise you that the API is never down, or that every guide stays here forever (but we do keep a [list of all the guides we took down](https://github.com/fazin-ahamed/hackclub-guides/blob/main/docs/cut-guides.csv), with links to the originals). So if your project really needs the data, please [keep a copy](/docs/api/how-fresh-is-the-data/#keep-a-copy). And that was the last page about how the API works, so now you can finally build something with it! [Build a search box](/docs/api/build-a-search-box/) is a good one to start with.
