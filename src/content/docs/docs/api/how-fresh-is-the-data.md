---
title: How fresh is the data
description: When the files of the API change, and how to keep your own copy without downloading everything again and again.
---

Your guide just got merged (congrats, we appreciate it!), but now you start your bot, and the guide isn't there. So is the API broken? No worries, most likely not (at least we hope so). A new guide needs a moment until it shows up, and maybe your bot is still using an old copy. So let's look at when the data changes, and how you always get the newest one.

## When does it change?

Many APIs look into a database every time you ask them something. Ours doesn't have one (simple is better, right?). All the files get made once, when the site gets built, and then they just sit there and wait for you. And the site only gets built again when something new gets merged. So on some days the files change a lot, and on other days not at all, it really depends on how lazy our dev team is.

That means for your new guide, just wait a few minutes until the site is done. And if you look at it in your browser, give it five minutes more, because browsers like to keep the old file for a while (that's the cache).

You want to know how old your data is (for some reason)? Every list has a `generatedAt`, and that's the moment when the site was last built. Right now that's `{{generatedAt}}` (this updates live, so it's always up to date, cool right?). If it's different from the last time you looked (which it most likely won't be), there's something new. But don't get too excited, sometimes somebody only fixed a button and the guides are still the same.

## How big are the files?

They're all tiny, even the biggest one is only {{size:catalog}}:

| File | Size |
| --- | --- |
| [`stats.json`](/api/v1/stats.json) | {{size:stats}} |
| [`topics.json`](/api/v1/topics.json) | {{size:topics}} |
| [`programs.json`](/api/v1/programs.json) | {{size:programs}} |
| [`search-index.json`](/api/v1/search-index.json) | {{size:search-index}} |
| [`guides.json`](/api/v1/guides.json) | {{size:guides}} |
| [`catalog.json`](/api/v1/catalog.json) | {{size:catalog}} |

Downloading `guides.json` once is no problem at all. But now imagine a bot that does it every minute. That's 1,440 times a day, for a file that most of the time didn't even change. So please don't do that (for both our sanity), there's a much smarter way.

## Keep a copy

Did you see how small `stats.json` is? It also has the `generatedAt` in it, and that's the whole trick. You ask the tiny file first if there's something new, and only if there is, you download the big one. The rest of the time you use the copy you already have.

In JavaScript it looks like this:

```js title="load-guides.mjs"
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://workshops.hackclub.com/api/v1';
const get = async (name) => (await fetch(`${API}/${name}.json`)).json();

async function loadGuides() {
  // 1. Ask the tiny file when the site was last built.
  const { generatedAt } = await get('stats');

  // 2. Your copy is from the same build? Then just use it.
  const copy = await readFile('guides-copy.json', 'utf8').then(JSON.parse).catch(() => null);
  if (copy?.generatedAt === generatedAt) {
    console.log('Nothing new, using your copy');
    return copy.guides;
  }

  // 3. There's something new, so download it and save it for the next time.
  const fresh = await get('guides');
  await writeFile('guides-copy.json', JSON.stringify(fresh));
  console.log(`Downloaded ${fresh.guides.length} guides`);
  return fresh.guides;
}

const guides = await loadGuides();
```

And in Python:

```python title="load_guides.py"
import json
from pathlib import Path
from urllib.request import urlopen

API = "https://workshops.hackclub.com/api/v1"
COPY = Path("guides-copy.json")


def get(name):
    with urlopen(f"{API}/{name}.json") as response:
        return json.load(response)


def load_guides():
    # 1. Ask the tiny file when the site was last built.
    generated_at = get("stats")["generatedAt"]

    # 2. Your copy is from the same build? Then just use it.
    if COPY.exists():
        copy = json.loads(COPY.read_text(encoding="utf-8"))
        if copy["generatedAt"] == generated_at:
            print("Nothing new, using your copy")
            return copy["guides"]

    # 3. There's something new, so download it and save it for the next time.
    fresh = get("guides")
    COPY.write_text(json.dumps(fresh), encoding="utf-8")
    print("Downloaded", len(fresh["guides"]), "guides")
    return fresh["guides"]


guides = load_guides()
```

Now run it twice. The first time you should see `Downloaded {{guideCount}} guides`, and the second time `Nothing new, using your copy`. Cool right? After that you can use `guides` just like in the [recipes](/docs/api/recipes/).

Maybe you're thinking, why don't we just look if `guideCount` changed? Because then you would miss a lot. If somebody fixes a typo in a title, there are still the same number of guides, but your copy is old.

## How often should you check?

Once a day is enough, or every time your program starts. And because you ask the tiny file first, it's also no drama if you check a bit more often (but don't do it too much, we don't want to nuke this site).

It's a different story if you have a website with a lot of visitors. Then please don't let every single browser download `guides.json` from us. Put a copy on your own site and update it once a day, that's also faster for your visitors.

## What this doesn't cover

The API can't send you a message when there's something new, you always have to ask it yourself. And it only tells you that something changed, but not what. You want to know that too? Then please check out [Get told about new guides](/guides/get-told-about-new-guides/), there you build exactly that.
