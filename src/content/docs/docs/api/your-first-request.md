---
title: Your first request
description: What JSON is, what a request is, and how to read your first guide from the API in a browser, a terminal, JavaScript and Python.
---

Ok so someone in your club or your friend told you to "just use the API", you nodded as if you knew what that meant, and now you're here because you have no idea what that means? No worries, we have all been there! This page goes through it slowly, and at the end you will have asked the site for data in four different ways. After this you will be able to explain what an API is.

## What even is an API (the greatest invention in the world)?

API is short for **Application Programming Interface**. Sounds complicated, but it's really just a way for one program to ask another one for something. Programmers love to exaggerate names, us included.

Imagine you're in a restaurant. You don't walk into the kitchen and cook your food yourself, do you? You just tell the waiter what you want and they bring it to you. You don't even have to know how the kitchen works, and that's what makes APIs so great.

An API is that waiter, he is the person transferring the food (data) to you. Your code is the guest, this site is the kitchen (preparing the data/food) and the guides are the food. So your code says "I would like all the guides please", and the API brings them to you.

## What you'll build

Nothing big yet, but everything you build later starts with this, it starts small and sometimes becomes something huge. You will ask the API for data in your browser, in the terminal, in JavaScript and in Python. After that you ask it for one single guide.

## What you need

Just a browser. If you want to try the code too, you need Node.js 18 or newer (check it with `node --version`) or Python 3. You don't have to do both, just skip the one you don't use. You have neither? Then please check out [Set up a place to code](/docs/place-to-code/) to get a quick introduction into setting up your coding environment.

## 1. Open an address

An API like this one is just a bunch of web addresses. A normal address gives you a web page, and these give you a file with data. When you ask for one, that's called a request, and what you get back is called the response. That's it, now you know more than most people who nod.

You want to try it? Paste this into your browser:

```txt
https://workshops.hackclub.com/api/v1/stats.json
```

You should see some text that starts with `{` and has words and numbers in it. It might look a bit different in your browser, some show it as plain text and some let you fold it open and closed. Both are fine. And congrats, that was your first request!

## 2. Read the JSON

The text you just saw is called JSON (seems like a lot, it's really not). It's a way to write down data so that every programming language can read it, and it only has a few rules:

- **Curly braces `{ }`:** hold things that have a name, like `"guideCount": {{guideCount}}`. The name is on the left and the value is on the right.
- **Square brackets `[ ]`:** hold a list.
- **Quotes:** go around text. Numbers don't need them.
- **`null`:** means that there's nothing here.

Here's a part of what you just opened:

```json
{
  "apiVersion": "{{apiVersion}}",
  "generatedAt": "{{generatedAt}}",
  "guideCount": {{guideCount}},
  "programCount": {{programCount}},
  "topicCount": {{topicCount}},
  "byDifficulty": { "beginner": {{byDifficulty.beginner}}, "intermediate": {{byDifficulty.intermediate}}, "advanced": {{byDifficulty.advanced}} }
}
```

The counts on this page update by themselves, so they should be the same as yours. They're a bit different? Then just reload both pages, one of them is probably an older copy. `generatedAt` tells you when the site was last built, and the counts are from that moment. You can also see that `byDifficulty` has its own curly braces with more names and values in them. You can put as many of these inside each other as you want.

## 3. Ask from a terminal

You like the terminal (everybody does)? Then `curl` does the same thing your browser just did:

```sh
curl https://workshops.hackclub.com/api/v1/stats.json
```

You get the same JSON, but probably all squished together. If you want it to look nice, let Python format it for you:

```sh
curl -s https://workshops.hackclub.com/api/v1/stats.json | python -m json.tool
```

The `-s` just hides the progress bar of curl. It can't find `python`? Then try `python3` instead.

## 4. Ask from JavaScript

Now let's do it in code. Create a file called `first.mjs` and put this in it:

```js title="first.mjs"
const res = await fetch('https://workshops.hackclub.com/api/v1/stats.json');
const stats = await res.json();
console.log(`${stats.guideCount} guides, ${stats.programCount} programs, ${stats.topicCount} topics`);
```

Run it with `node first.mjs`, and you should see something like `{{guideCount}} guides, {{programCount}} programs, {{topicCount}} topics`.

So what happens here? `fetch` sends the request and gives you the response. Then `res.json()` turns the text into something your code can work with, so `stats.guideCount` is now a normal number. Please don't change the `.mjs` at the end of the file name, because older versions of Node.js need it to use `await` like this.

## 5. Ask from Python

You're more of a Python person? Great, it works the same way and you don't have to install anything. Create `first.py`:

```python title="first.py"
import json
from urllib.request import urlopen

with urlopen("https://workshops.hackclub.com/api/v1/stats.json") as response:
    stats = json.load(response)

print(stats["guideCount"], "guides,", stats["programCount"], "programs,", stats["topicCount"], "topics")
```

Run it with `python first.py`, and you get the same line as in JavaScript. The only real difference is how you read a value. JavaScript uses a dot, and Python uses `stats["guideCount"]`.

## 6. Ask for one guide

So far you only got some numbers, so let's get a real guide now. Every guide has its own address, and it ends with the name of the guide. Create `one.mjs` and put this in it:

```js title="one.mjs"
const res = await fetch('https://workshops.hackclub.com/api/v1/guides/atari-breakout.json');
const guide = await res.json();
console.log(guide.title);
console.log(guide.difficulty, guide.time);
console.log(guide.url);
```

Run it with `node one.mjs`, and you should see this:

```txt
{{guide:atari-breakout.title}}
{{guide:atari-breakout.difficulty}} {{guide:atari-breakout.time}}
{{guide:atari-breakout.url}}
```

There's a lot more in there, like who wrote it, its topics and its languages. You can find all of it in [What a guide looks like](/docs/api/guides/).

You want a different guide? Then open [`guides.json`](/api/v1/guides.json), which has every guide in one big list, and look for its `slug`. A slug is just the short name of a guide in its web address, with hyphens instead of spaces. The slug of Atari Breakout is `guides/atari-breakout`, and you only need the part after the slash.

## Test it

Now let's break it on purpose! Change the name in `one.mjs` to `javascript-snak`, which doesn't exist, and run it again. You will get an error like `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`.

Why does that happen? The site couldn't find the guide, so it sent its "Page not found" page. That's a web page and not JSON, so `res.json()` has no idea what to do with it. The site did tell you that something was wrong, but our code never checked. So please always look at `res.ok` first:

```js title="careful.mjs"
const res = await fetch('https://workshops.hackclub.com/api/v1/guides/javascript-snak.json');
if (!res.ok) {
  console.log(`No such guide (${res.status}). Check the slug.`);
} else {
  console.log((await res.json()).title);
}
```

Now you should see `No such guide (404). Check the slug.` The 404 means "not found", and with this API it's almost always just a typo in the address.

You're using Python? There a 404 gives you an `HTTPError`, and you can catch it with `except urllib.error.HTTPError`. Just add `import urllib.error` at the top first.

## What this doesn't cover

You want to use the API on your own website? That works, and [Tips and troubleshooting](/docs/api/tips/#from-a-web-page) shows you how. And if you want to filter the guides, you have to do that in your own code, because the API can't do it for you.

## What's next

You made it, and now you know how to use an API! Next I would advise you to check out [What you can get](/docs/api/endpoints/) and pick the list you need, and then try some of the [filtering and sorting recipes](/docs/api/recipes/). Or you just start building, [a search box](/docs/api/build-a-search-box/) only takes about 40 lines of HTML.
