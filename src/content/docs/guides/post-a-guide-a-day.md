---
title: "Post a guide a day"
description: "Build a little bot that posts a new guide in your Slack or Discord every morning."
type: guide
authors:
  - { name: "jeremy341", github: "jeremy341" }
license: "MIT"
topics: ["Web", "Bots"]
category: "Workshops API"
order: 3
languages: ["JavaScript", "Node.js"]
tags: ["api", "slack", "discord", "webhook", "github actions"]
difficulty: intermediate
time: "1 hour"
live_numbers: true
build_next: ["make-a-workshop-handout"]
---

Your club chat is a bit too quiet lately, and nobody knows what to build? Then let's build a bot that posts a guide every morning, a short one for beginners, so everybody could finish it on the same day. And the best part is that you only set it up once, and after that it runs all by itself.

## What you will build

A small program that picks a random guide and sends it to a channel in Slack (or Discord, if your club uses that). Then GitHub runs it for you every morning, so your computer doesn't even have to be on.

## What you need

- Node.js, and [a place to write code](/docs/place-to-code/#nodejs).
- A Slack or a Discord where you're allowed to add a bot. Please use a channel of your own club for it, nobody likes a bot that shows up out of nowhere.
- A GitHub account for the last step.

## 1. Pick a guide

Create a file called `post-guide.mjs` and put this in it:

```js title="post-guide.mjs"
const res = await fetch('https://workshops.hackclub.com/api/v1/guides.json');
const { guides } = await res.json();

// Only guides for beginners that take an hour or less.
const short = guides.filter(
  (g) => g.difficulty === 'beginner' && g.minutes !== null && g.minutes <= 60,
);

const guide = short[Math.floor(Math.random() * short.length)];
const link = guide.external ?? guide.url;

console.log(guide.title, link);
```

Run it with `node post-guide.mjs`, and you should see the name of a guide and its link. Run it again and you get a different one (if not, you're just really lucky).

Your club only does hardware? Then add `&& g.topics.includes('Hardware')` to the filter. You can put everything in there that you want, the [recipes](/docs/api/recipes/) have a lot more of these.

## 2. Get the address of your channel

Your program needs to know where to send the guide. Slack and Discord both have something for that, it's called a webhook. That's just a secret address for one channel, and everything you send to it shows up there as a message.

**In Slack:**

1. Go to [api.slack.com/apps](https://api.slack.com/apps), click **Create New App**, choose **Pick features** and click **Continue**. Give it a name and pick your Slack.
2. Open **Incoming Webhooks** in the settings of your app and switch it on.
3. Click **Add New Webhook to Workspace**, pick your channel and click **Authorize**.
4. Copy the address, it starts with `https://hooks.slack.com/`.

**In Discord:**

1. Open the settings of your channel and go to **Integrations**, then **Webhooks**.
2. Click **New Webhook** and give it a name.
3. Click **Copy Webhook URL**.

Now create a file called `.env` next to your program and put the address in there:

```sh title=".env"
WEBHOOK_URL=paste-your-address-here
```

Please never put it in your code and never show it to anybody. Whoever has this address can write in your channel, and I promise you that somebody will do it. You use git already? Then write `.env` in your `.gitignore` too.

## 3. Send it

Let's send something! Put this at the end of `post-guide.mjs`:

```js title="post-guide.mjs"
const text = `Guide of the day: ${guide.title} (${guide.time ?? 'a short one'})
${guide.description}
${link}`;

const answer = await fetch(process.env.WEBHOOK_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
});

if (!answer.ok) throw new Error(`It did not work: ${answer.status} ${await answer.text()}`);
console.log('Sent!');
```

You use Discord? There the message is called `content` and not `text`, so change that one line to this:

```js
  body: JSON.stringify({ content: text }),
```

Now run it, but this time tell Node.js to read your `.env` file too:

```sh
node --env-file=.env post-guide.mjs
```

It should say `Sent!`, and now look at your channel. There's your first guide, cool right?

## 4. Let GitHub do it every morning

You could start it yourself every morning, but you would forget it on day three (I would). So let's give this job to GitHub, it's free for public repositories.

1. Put your `post-guide.mjs` in a repository on GitHub, but **not** the `.env` file.
2. In the repository, go to **Settings > Secrets and variables > Actions** and click **New repository secret**. Call it `WEBHOOK_URL` and paste your address. Nobody can read it there, not even you.
3. Create the file `.github/workflows/guide-of-the-day.yml` and put this in it:

```yaml title=".github/workflows/guide-of-the-day.yml"
name: Guide of the day

on:
  schedule:
    - cron: '17 7 * * 1-5'
  workflow_dispatch:

jobs:
  post:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: node post-guide.mjs
        env:
          WEBHOOK_URL: ${{ secrets.WEBHOOK_URL }}
```

The weird line with `cron` says when it runs, so this one means 7:17 from Monday to Friday. It's always in UTC, so you have to change the 7 if you live somewhere else. And why 17 and not just 0? Everybody takes the full hour, so GitHub has a lot to do then, and your guide would come late.

You don't have to wait until tomorrow to see if it works. Open **Actions** in your repository, pick **Guide of the day** and click **Run workflow**. That button is there because of `workflow_dispatch`.

## Test it

- **It says `Failed to parse URL`?** Then it can't find your address. Check if the secret is really called `WEBHOOK_URL`, or if you forgot the `--env-file=.env`.
- **It says `404`?** The address is wrong, or somebody deleted the webhook. Just make a new one.
- **It says `400`?** Then you probably mixed up `text` and `content`. Slack wants `text`, and Discord wants `content`.
- **It doesn't run in the morning?** GitHub can be a bit late, so give it some time. And if nobody changes anything in a public repository for 60 days, GitHub stops it, but you can switch it on again under **Actions**.

## What's next?

The bot doesn't remember what it already posted, so after a few weeks you will see a guide twice. You don't want that? Then take the next guide in the list every day, and not a random one:

```js
const day = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
const guide = short[day % short.length];
```

Now you don't see the same guide again for a very long time. Or you only post guides from one program, then download `/api/v1/guides/by-program/sprig.json` and not `guides.json`. There are a lot fewer of them, so please check first if your filter still finds some.

## What this doesn't cover

The bot can only talk, so it doesn't answer when somebody writes something. If you want a real one that does, we have guides for that: [Discord message bot](/guides/discord-message-bot/) and [Make a Slack bot](/guides/stardance-make-a-slack-bot/). And if you want to do this on paper for your next meeting, please check out [Make a workshop handout](/guides/make-a-workshop-handout/).
