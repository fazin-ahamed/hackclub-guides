---
title: Workshops API
description: Get every guide, program and topic on this site as JSON, free and with no key. Start here.
---

Ok so let me guess, you're planning to build a bot or some kind of dashboard and want to use the Workshops API? Maybe some kind of bot that suggests a beginner guide every Monday? Then this is the perfect place! Instead of painstakingly copying and pasting every guide into a spreadsheet and feeding it to the bot, we will give you an API (the greatest invention of all time).

It gives you every guide, program and topic on this site as data. It's free, you don't need a key and you don't have to sign up for anything. You could use it for a Slack or Discord bot, a search box on your own site, a dashboard for your club or a list you print out for your next meeting. The possibilities are endless, and we are really excited to see what you build with these endless possibilities.

## Try it

You want to see what it looks like? Just open [https://workshops.hackclub.com/api/v1/stats.json](https://workshops.hackclub.com/api/v1/stats.json) in your browser. It shows you how many guides, programs and topics the site has. And that's already the whole idea, every address of the API gives you a file with data in it. The format is called JSON.

You can do the same in your code. This gets the list of all guides and tells you how many there are:

```js
const res = await fetch('https://workshops.hackclub.com/api/v1/guides.json');
const { guides } = await res.json();
console.log(`There are ${guides.length} guides`);
```

```python
import json
from urllib.request import urlopen

with urlopen("https://workshops.hackclub.com/api/v1/guides.json") as r:
    guides = json.load(r)["guides"]
print(len(guides), "guides")
```

You would rather use the terminal? Then this one shows you the same file you just opened in your browser:

```bash
curl https://workshops.hackclub.com/api/v1/stats.json
```

You don't understand any of this yet? No worries, please check out [Your first request](/docs/api/your-first-request/). It goes through everything slowly and explains every word.

## How it works

Every time the site gets rebuilt, it also saves its data as JSON files. There's one file for each list, so all guides, all programs and all topics, and one for every single guide, program and topic. When you ask the API for something, you just download one of those files, but no worries, most of them are very small.

That makes it simple, but there are three things it can't do:

- **Search or filter for you:** you download the whole list and filter it in your own code. The list of all guides is about 600 KB. [Filtering and sorting recipes](/docs/api/recipes/) has code you can copy for that.
- **Give you live data:** the files only change when the site gets rebuilt. Every list tells you when that was, just look for `generatedAt`. So I would advise you to call the API about once a day.
- **Change the site:** you can only read from it, so don't worry, you can't break anything.

You want to use it on your own website? That works too, a page on any site is allowed to read the API. If you run into problems, please check out [Tips and troubleshooting](/docs/api/tips/#from-a-web-page).

## In this section

You're new to the word API and its context? Then I would advise you to start with the first two pages, which will bring you right into the world of the world's greatest invention. Afterwards you can read the rest to get a better overview of how the Workshops API works.

1. [Your first request](/docs/api/your-first-request/): what JSON is, and four ways to ask for it.
2. [What you can get](/docs/api/endpoints/): every address, and what it gives you.
3. [What a guide looks like](/docs/api/guides/): every field of a guide, with a real example.
4. [Fields at a glance](/docs/api/field-reference/): the same fields in a table, so you can look them up quickly.
5. [Programs, topics and search](/docs/api/programs-and-topics/): what the other data looks like.
6. [Filtering and sorting recipes](/docs/api/recipes/): lots of small snippets you can copy, in JavaScript and Python.
7. [Examples you can copy](/docs/api/examples/): short programs for common jobs.
8. [How fresh is the data](/docs/api/how-fresh-is-the-data/): when the files change, and how to keep your own copy.
9. [Tips and troubleshooting](/docs/api/tips/): what to do about empty fields and errors.
10. [Versions, OpenAPI and licences](/docs/api/versions/): what stays the same, and what you have to do if you reuse a guide.

You learn better by building something? Me too, so we made these for you to check out:

- [Build a search box](/docs/api/build-a-search-box/): one HTML file that searches every guide while you type.
- [Build a topic page](/docs/api/build-a-topic-page/): a page for your club's site where people can pick a topic and a level.
- [Post a guide a day](/docs/api/post-a-guide-a-day/): a bot that posts a beginner guide in your Slack channel every morning.
- [Make a workshop handout](/docs/api/make-a-workshop-handout/): a script that turns a topic into a list for your next meeting.
- [Get told about new guides](/docs/api/watch-for-new-guides/): a script that tells you when there are new guides.

## What this doesn't cover

You want to add or fix a guide? Sorry, wrong page for this, the API can't do that, but we would love to see your pull request! So please read [Write a guide](/docs/write/) first. If you want to know how the API itself is made, [How the API is built](/docs/website/how-the-api-is-built/) explains it.

You found a mistake or something is missing? Then please open an issue or a pull request on [GitHub](https://github.com/fazin-ahamed/hackclub-guides).
