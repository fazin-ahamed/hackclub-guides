---
title: "Build a topic page"
description: "Build a page for your club where people pick a topic and a level, and get all the guides that fit."
type: guide
authors:
  - { name: "jeremy341", github: "jeremy341" }
license: "MIT"
topics: ["Web"]
category: "Workshops API"
order: 2
languages: ["JavaScript", "HTML"]
tags: ["api", "club website"]
difficulty: beginner
time: "45 minutes"
live_numbers: true
build_next: ["post-a-guide-a-day"]
---

Somebody new joins your club and asks you what they should build first (we were all at that point once). You could send them a list of links, but next month half of it is old and you have to do it all over again. So let's build a page that does this for you! People pick what they like, and the list is always up to date.

## What you will build

A page with two menus, one for the topic and one for the level. You pick Hardware and get all the hardware guides, and then you pick beginner and only the easy ones are left. And you can also send somebody a link that opens the right topic for them.

## What you need

The same as for the [search box](/guides/build-a-search-box/), so a bit of HTML and JavaScript and [a place to write it](/docs/place-to-code/#a-web-page). You didn't build the search box? No worries, you don't need it for this one (still, go build it, it's a great intro).

## 1. Make the page

Create a file called `learn.html` and put this in it:

```html title="learn.html"
<!doctype html>
<meta charset="utf-8">
<title>Guides for our club</title>
<h1>Guides for our club</h1>
<label>Topic <select id="topic"></select></label>
<label>Level
  <select id="level">
    <option value="">any level</option>
    <option>beginner</option>
    <option>intermediate</option>
    <option>advanced</option>
  </select>
</label>
<p id="count">Loading...</p>
<ul id="list"></ul>
```

Open it in your browser. You see a title and two menus, and it says "Loading..." forever, because we didn't tell it to load anything yet.

## 2. Fill the topic menu

We could write all the topics into the HTML, but then you have to change it every time we get a new one. So let's ask the API for them. Put this at the end of the file:

```html title="learn.html"
<script type="module">
  const API = 'https://workshops.hackclub.com/api/v1';
  const topicMenu = document.querySelector('#topic');
  const levelMenu = document.querySelector('#level');
  const count = document.querySelector('#count');
  const list = document.querySelector('#list');

  const res = await fetch(`${API}/topics.json`);
  const { topics } = await res.json();
  for (const topic of topics) {
    topicMenu.append(new Option(`${topic.name} (${topic.guideCount})`, topic.slug));
  }

  // The next step goes here.
</script>
```

Reload the page and open the topic menu. Now you should see all {{topicCount}} topics in there, like `Web ({{topic:web.guideCount}})` and `Hardware ({{topic:hardware.guideCount}})`. It still says "Loading..." under it, but not for long.

`new Option` makes one line of the menu. The first part is what people see, and the second part is what our code gets when somebody picks it. We use the slug for that, and you'll see why in a second.

## 3. Show the guides

Don't worry, this time you can keep your script. Just replace the line `// The next step goes here.` with this:

```js title="learn.html"
  let guides = [];

  async function loadTopic() {
    count.textContent = 'Loading...';
    const res = await fetch(`${API}/guides/by-topic/${topicMenu.value}.json`);
    guides = (await res.json()).guides;
    show();
  }

  function show() {
    const level = levelMenu.value;
    const shown = guides.filter((g) => level === '' || g.difficulty === level);

    count.textContent = `${shown.length} guides`;
    list.replaceChildren();

    for (const guide of shown) {
      const link = document.createElement('a');
      link.href = guide.external ?? guide.url;
      link.textContent = guide.title;

      const item = document.createElement('li');
      item.append(link, ` (${guide.time ?? 'no time'}): ${guide.description}`);
      list.append(item);
    }
  }

  topicMenu.addEventListener('change', loadTopic);
  levelMenu.addEventListener('change', show);

  // The last step goes here.
  loadTopic();
```

Reload the page, and you should see `{{topic:web.guideCount}} guides`, because Web is the first topic. Now play around with both menus. Cool, right?

Every topic has its own file with all of its guides, and its address has the slug in it, like `guides/by-topic/hardware.json`. That's why we put the slug in the menu. So when somebody picks a new topic, `loadTopic` only downloads this one file.

The level is different. We already have all the guides of the topic, so `show` only has to hide the ones that don't fit, and nothing gets downloaded again.

And what's `guide.external ?? guide.url`? Some guides can be on another site, and then the right link is in `external`. All the others have `null` there, so they use the normal `url`.

## 4. Send somebody a link

Now the best part. Replace the line `// The last step goes here.` with this:

```js title="learn.html"
  const wanted = new URLSearchParams(location.search).get('topic');
  if (topics.some((topic) => topic.slug === wanted)) topicMenu.value = wanted;
```

Go to the address of your page, put `?topic=games` at the end and press Enter. It should open with Games now. So the next time somebody asks you how to start with hardware, just send them your page with `?topic=hardware`.

Why do we check if the topic exists? People make typos, and with `?topic=gmaes` the menu would be empty. This way they just get the first topic, like always.

## Test it

- **The topic menu stays empty?** Press <kbd>F12</kbd> (<kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a Mac) and open **Console**, the error is in there. [Tips and troubleshooting](/docs/api/tips/) tells you what it means.
- **It says 0 guides?** Then this topic has no guides for that level right now. Pick another level.
- **It says "Loading..." forever?** The code from step 3 has to be inside of the `<script>`, so check if it's really where the comment was.

## What's next?

It works, but it doesn't look like your club yet. Here are a few ideas:

- Give it some colors and your logo with CSS, because it does look bad right now.
- Put a picture next to every guide. It's in `guide.thumbnail`, but not every guide has one, so check if it's `null` first.
- Add a third menu for the language. The [recipes](/docs/api/recipes/#one-language) show you how to filter for it.

You have a lot of visitors? Then please don't let all of them download the files from us, and put a copy on your own site. [How fresh is the data](/docs/api/how-fresh-is-the-data/#how-often-should-you-check) has more about that. I won't list all the reasons, but please do keep a copy on your own site.

## What this doesn't cover

You can't search on this page, but you could put the [search box](/guides/build-a-search-box/) right on top of it. And if you want your club to get a new guide every day without opening a page at all, [Post a guide a day](/guides/post-a-guide-a-day/) is next.
