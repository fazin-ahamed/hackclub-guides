---
title: "Get told about new guides"
description: "Build a little script that remembers which guides you already know, and tells you when there's a new one."
type: guide
authors:
  - { name: "jeremy341", github: "jeremy341" }
license: "MIT"
topics: ["Web", "Bots"]
category: "Workshops API"
order: 5
languages: ["JavaScript", "Node.js"]
tags: ["api", "slack", "discord", "webhook", "github actions"]
difficulty: intermediate
time: "1 hour"
live_numbers: true
---

You're sitting in your club meeting, and somebody says "wait, there's a guide for that now?". And of course you had no idea. So let's build something that tells you about new guides before everybody else knows about them (you don't have to tell them how you do it).

There's only one problem, the API doesn't tell you when a guide was added. But we don't need that. We just write down every guide we know today, and tomorrow we look which ones aren't on our list yet.

## What you will build

A small program that gets all the guides and compares them with the ones from last time. If there's a new one, you get a message in Slack or Discord, and if there's nothing new, it stays quiet. At the end GitHub runs it for you every day.

## What you need

- Node.js, and [a place to write code](/docs/place-to-code/#nodejs).
- The webhook from [Post a guide a day](/guides/post-a-guide-a-day/#2-get-the-address-of-your-channel), but only if you want it in Slack or Discord. Without one it just shows you everything in the terminal.
- A GitHub account for the last step.

## 1. Write down what you know

Make a new folder, create a file called `new-guides.mjs` in it and put this in there:

```js title="new-guides.mjs"
import { readFile, writeFile } from 'node:fs/promises';

const res = await fetch('https://workshops.hackclub.com/api/v1/guides.json');
if (!res.ok) throw new Error(`The API answered ${res.status}`);
const { guides } = await res.json();

// The guides from last time, or null if this is the first time.
const before = await readFile('seen.json', 'utf8').then(JSON.parse).catch(() => null);

// Save the guides from today for the next time.
const today = Object.fromEntries(guides.map((g) => [g.slug, g.title]));
await writeFile('seen.json', JSON.stringify(today, null, 2));

console.log(`Wrote down ${guides.length} guides`);
```

Run it with `node new-guides.mjs`. It should say `Wrote down {{guideCount}} guides`, and now there's a file called `seen.json` next to it. Open it, and you see the slug and the title of every guide. That's the whole memory of your program.

Why do we save the slug and not just the title? Because somebody could fix a typo in a title, and then your program would think it's a new guide. The slug stays the same.

## 2. Find the new ones

Now the interesting part. Put this at the end of your file:

```js title="new-guides.mjs"
const added = before ? guides.filter((g) => !(g.slug in before)) : [];
const gone = before ? Object.keys(before).filter((slug) => !(slug in today)) : [];

const lines = [
  ...added.map((g) => `New guide: ${g.title} ${g.external ?? g.url}`),
  ...gone.map((slug) => `Not there anymore: ${before[slug]}`),
];

console.log(lines.join('\n') || 'Nothing new');
```

Run it again, and it says `Nothing new`. Of course it does, you ran it one minute ago.

So how do you know that it really works? You don't want to wait two weeks for a new guide, so let's just trick it:

1. Open `seen.json` and delete one line in the middle. Your program now thinks that it has never seen this guide.
2. Write `"guides/my-fake-guide": "My fake guide",` in a new line under the first `{`. That's a guide that doesn't exist anymore.
3. Save it and run the program again.

```txt
Wrote down {{guideCount}} guides
New guide: Dodge https://workshops.hackclub.com/guides/dodge/
Not there anymore: My fake guide
```

You see the guide you deleted there, and not Dodge (if you deleted Dodge too, respect). Run it one more time and it's quiet again, because it wrote everything down. Cool, right?

## 3. Send it to your chat

You don't want to look into the terminal every day, so let's send it to your channel. Put this at the end:

```js title="new-guides.mjs"
if (lines.length > 0 && process.env.WEBHOOK_URL) {
  // More than 10 would be too much for one message.
  const text = lines.slice(0, 10).join('\n');
  const answer = await fetch(process.env.WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!answer.ok) throw new Error(`It did not work: ${answer.status} ${await answer.text()}`);
  console.log('Sent!');
}
```

It's the same as in [Post a guide a day](/guides/post-a-guide-a-day/#3-send-it), so for Discord you write `{ content: text }` and not `{ text }`. Your address goes into the `.env` file again, and please write `.env` in your `.gitignore` too.

Trick your program one more time like before, and then run it with your address:

```sh
node --env-file=.env new-guides.mjs
```

Now look at your channel, there should be a message.

## 4. Let GitHub do it every day

This one is a bit different from last time. GitHub starts with a fresh computer every day, so it would forget `seen.json` again. That's why it has to save the file in your repository when it's done.

1. Put `new-guides.mjs` and `seen.json` in a repository on GitHub, but **not** the `.env` file.
2. Go to **Settings > Secrets and variables > Actions**, click **New repository secret**, call it `WEBHOOK_URL` and paste your address.
3. Create the file `.github/workflows/new-guides.yml` and put this in it:

```yaml title=".github/workflows/new-guides.yml"
name: New guides

on:
  schedule:
    - cron: '23 15 * * *'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: node new-guides.mjs
        env:
          WEBHOOK_URL: ${{ secrets.WEBHOOK_URL }}
      - name: Save the list
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add seen.json
          git diff --cached --quiet || (git commit -m "Update the list of guides" && git push)
```

It runs every day at 15:23 UTC. The last step saves the list, but only if it changed, and `contents: write` is there so that GitHub is allowed to do that.

To try it out, open **Actions** in your repository, pick **New guides** and click **Run workflow**.

## Test it

- **It always says `Nothing new`?** That can be true, on some days nobody adds a guide. Trick it like in step 2, then you know for sure.
- **It never finds anything, even when you trick it?** Look if you're in the right folder. It reads `seen.json` from the folder where you start it.
- **You got a message with 10 guides at once?** Then it didn't run for a long time, or somebody really had a lot of free time.
- **GitHub says `Permission denied` or `403` at the last step?** Then it's not allowed to save the file. Check if you have the two lines with `permissions` in there.

## What's next?

Your club only does hardware? Then add `&& g.topics.includes('Hardware')` in the line with `added`, and it only tells you about those. You can find more filters in the [recipes](/docs/api/recipes/).

## What this doesn't cover

It only tells you that a guide is new, but not when somebody changed an old one. And if a guide gets added and deleted again between two runs, you will never know that it was there (but then you didn't miss much).
