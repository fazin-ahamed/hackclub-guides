---
title: "Build a search box"
description: "Build your own little web page that searches all guides while you type."
type: guide
authors:
  - { name: "jeremy341", github: "jeremy341" }
license: "MIT"
topics: ["Web"]
category: "Workshops API"
order: 1
languages: ["JavaScript", "HTML"]
tags: ["api", "search"]
difficulty: beginner
time: "30 minutes"
live_numbers: true
build_next: ["build-a-topic-page"]
---

Let's build something you can actually use! You have a website for your club, and people there should find a guide without leaving it. Our site has a search box, but yours doesn't yet, so let's change that. You only need one HTML file, and it's done in a few minutes.

## What you will build

A page with a text box. You type `arduino led`, and while you're still typing, you see all the guides that fit, with a link to each of them. I kept the design very simple, so you can make it look the way you want.

## What you need

A bit of HTML and JavaScript, and a place to write it. You don't have one yet? Then please check out [Set up a place to code](/docs/place-to-code/#a-web-page) first.

## 1. Make the page

Create a file called `search.html` and put this in it:

```html title="search.html"
<!doctype html>
<meta charset="utf-8">
<title>Find a guide</title>
<input id="q" placeholder="Search guides" autofocus>
<p id="count"></p>
<ul id="results"></ul>
```

Now open it in your browser. You see an empty box, and nothing happens when you type. That's fine, because it doesn't know any guides yet.

## 2. Get the guides

So let's give it some. Put this at the end of the file:

```html title="search.html"
<script type="module">
  const res = await fetch('https://workshops.hackclub.com/api/v1/search-index.json');
  const { guides } = await res.json();
  document.querySelector('#count').textContent = `${guides.length} guides loaded`;
</script>
```

Save it and reload the page. Now you should see `{{guideCount}} guides loaded`, so all the guides are already in your browser.

Why do we use `search-index.json` and not `guides.json`? It has the same guides in it, but only with the parts you need for a search, so it's only {{size:search-index}} and not {{size:guides}}. And you only download it once, when the page opens. After that the search doesn't need the internet anymore, and that's why it's so fast.

## 3. Search while you type

This is the fun part. Delete the whole script from step 2, and put this one there instead (yup, I just wasted your time :)

```html title="search.html"
<script type="module">
  const res = await fetch('https://workshops.hackclub.com/api/v1/search-index.json');
  const { guides } = await res.json();

  // Put everything we want to search into one long text for each guide.
  const rows = guides.map((g) => ({
    guide: g,
    title: g.title.toLowerCase(),
    text: [g.title, g.description, ...g.topics, ...g.languages, ...g.tags].join(' ').toLowerCase(),
  }));

  const box = document.querySelector('#q');
  const count = document.querySelector('#count');
  const results = document.querySelector('#results');

  function search() {
    const words = box.value.toLowerCase().split(' ').filter(Boolean);
    results.replaceChildren();

    if (words.length === 0) {
      count.textContent = `${guides.length} guides to search`;
      return;
    }

    // Keep the guides that have every word in them.
    const hits = rows.filter((row) => words.every((word) => row.text.includes(word)));

    // Guides with all the words in the title go first.
    const inTitle = (row) => words.every((word) => row.title.includes(word));
    hits.sort((a, b) => inTitle(b) - inTitle(a));

    count.textContent = `${hits.length} guides found`;

    for (const { guide } of hits.slice(0, 20)) {
      const link = document.createElement('a');
      link.href = guide.external ?? guide.url;
      link.textContent = guide.title;

      const item = document.createElement('li');
      item.append(link, ` (${guide.difficulty ?? 'any level'}, ${guide.time ?? 'no time'})`);
      results.append(item);
    }
  }

  box.addEventListener('input', search);
  search();
</script>
```

Reload the page and type `arduino led`. You should see fewer guides with every letter. Cool, right? You just built your own search!

## How does it work?

It looks like a lot of code, but it only does three things:

1. **It makes one long text for each guide.** The title, the description, the topics, the languages and the tags all go in there, in lower case. So it doesn't matter if you type `Arduino` or `arduino`.
2. **It looks for your words in there.** With `every`, a guide only stays if it has all of them. If you want guides that have at least one of them, just change `words.every` to `words.some` in that line.
3. **It shows the best ones.** If your words are in the title, the guide goes to the top. And `slice(0, 20)` only shows the first 20, because nobody reads 200 results anyway.

Maybe you're asking yourself why we use `textContent` and not `innerHTML`. Everybody can write a guide, and if somebody puts HTML in a title, `innerHTML` would run it on your page. With `textContent` it's always just text, so you're safe.

## Test it

- **You still see nothing after step 2?** Press <kbd>F12</kbd> (<kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a Mac) and open **Console**, the error is in there. [Tips and troubleshooting](/docs/api/tips/) tells you what it means.
- **You can't find a guide that you know?** Check if you made a typo. This search is very strict, so with `ardiuno` you get nothing.
- **Nothing happens when you type?** Then the script from step 2 is probably still in there. You have to delete it and use the one from step 3.

## What's next?

Now make it yours! Here are a few ideas:

- Give it some CSS, because right now it looks like it's from 1995 (on purpose of course).
- Add buttons for the difficulty. It's just one more filter: `hits.filter((row) => row.guide.difficulty === 'beginner')`.
- Show a picture next to each guide. For that you have to use `guides.json`, because the pictures aren't in the search index.

## What this doesn't cover

It doesn't forgive typos, and it doesn't look into the text of the guides, only into the things from above. It also finds your word in the middle of other words, so `led` finds "called" too. The search on our own site is better at all of this (of course it is), but it also has a lot more code. And if you would rather have a list where people pick a topic, [Build a topic page](/guides/build-a-topic-page/) is the next one.
