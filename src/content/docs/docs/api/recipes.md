---
title: Filtering and sorting recipes
description: Short JavaScript and Python snippets to filter, sort and count the guides from the API.
---

Ok so now you've got all {{guideCount}} guides, your club meets on Saturday and you want to present some of them, but you have no clue which ones to pick? You could read all of them, but then you wouldn't be done by Saturday (probably). And the API can't filter for you, because it only gives you files. So we get the whole list once, and then your code does the boring part.

That's what these recipes are for. Each one is just a few lines, in JavaScript and in Python, so take the ones you need and mix them, adjust them or do whatever you like with them.

## Get the guides first

Every recipe on this page needs the list of guides, so put this at the top of your file:

```js
const res = await fetch('https://workshops.hackclub.com/api/v1/guides.json');
const { guides } = await res.json();
```

```python
import json
from urllib.request import urlopen

with urlopen("https://workshops.hackclub.com/api/v1/guides.json") as response:
    guides = json.load(response)["guides"]
```

For JavaScript your file has to end in `.mjs`, just like in [Your first request](/docs/api/your-first-request/). For Python you don't have to install anything (we love Python).

There's one trap you should know about before we start. Some fields can be empty, so you get `null` instead of a number. JavaScript thinks that `null <= 60` is true, so a guide without a time would suddenly count as a quick one. Python doesn't even try, it just stops with an error. That's why the recipes always check first if there's a time at all. You can find more of these traps in [Tips and troubleshooting](/docs/api/tips/#empty-fields).

## Filter

### Quick guides for beginners

Back to your Saturday. You have an hour, and most people there have never coded before, so you need something short and beginner friendly? Then this is the code for you:

```js
const quick = guides.filter(
  (g) => g.difficulty === 'beginner' && g.minutes !== null && g.minutes <= 60,
);
```

```python
quick = [
    g for g in guides
    if g["difficulty"] == "beginner" and g["minutes"] is not None and g["minutes"] <= 60
]
```

You have a little bit more time? Just change the 60. And if you want to see what you found, loop over it:

```js
for (const g of quick) console.log(g.title, g.url);
```

```python
for g in quick:
    print(g["title"], g["url"])
```

That works for every list on this page, so we won't repeat it each time.

### One topic

A guide can have more than one topic, and the first one is its main topic. So you have to decide, do you want everything that has a bit of hardware in it, or only the real hardware guides?

```js
const anyHardware = guides.filter((g) => g.topics.includes('Hardware'));
const mainHardware = guides.filter((g) => g.topics[0] === 'Hardware');
```

```python
any_hardware = [g for g in guides if "Hardware" in g["topics"]]
main_hardware = [g for g in guides if g["topics"][0] == "Hardware"]
```

Please write the topic with a capital letter here, `hardware` finds nothing. And if you only need this one topic, you can skip the filter and download [`/api/v1/guides/by-topic/hardware.json`](/api/v1/guides/by-topic/hardware.json) instead.

### One language

This works almost like the topics, but we make everything lower case first. Then it doesn't matter if somebody writes `JavaScript` or `javascript`, because you should always keep a good user experience in mind:

```js
const js = guides.filter((g) => g.languages.some((l) => l.toLowerCase() === 'javascript'));
```

```python
js = [g for g in guides if any(l.lower() == "javascript" for l in g["languages"])]
```

### Guides for a running program

You want people to get something for their project? Then only show them the guides of programs that are still running:

```js
const live = guides.filter((g) => g.program?.status === 'running');
```

```python
live = [g for g in guides if g["program"] and g["program"]["status"] == "running"]
```

See the small `?` in the JavaScript one? Many guides don't belong to a program, and without it your code would crash at the first one of them.

### Guides from one person

You wrote some guides yourself and want to show them on your own website? Put your GitHub name in here:

```js
const mine = guides.filter((g) => g.authors.some((a) => a.github === 'shayanhalder'));
```

```python
mine = [g for g in guides if any(a.get("github") == "shayanhalder" for a in g["authors"])]
```

Nothing found? Then the guide most likely only has your name and not your GitHub. Add it to the guide, and it works after the next update of the site.

### Words in the title, description or tags

And sometimes you just want to search for something. This finds every guide that has all of your words in it, and the order doesn't matter:

```js
const words = 'discord bot'.split(' ');
const found = guides.filter((g) => {
  const text = [g.title, g.description, ...g.tags].join(' ').toLowerCase();
  return words.every((w) => text.includes(w));
});
```

```python
words = "discord bot".split()
found = []
for g in guides:
    text = " ".join([g["title"], g["description"]] + g["tags"]).lower()
    if all(w in text for w in words):
        found.append(g)
```

You want a real search box where people can type? Then please check out [Build a search box](/docs/api/build-a-search-box/).

## Sort

So now you have your guides, but they're still sorted by title, and nobody picks a guide by its first letter. You can use these on all the guides, or on a list you already filtered.

### Shortest first

```js
const shortest = [...guides].sort((a, b) => (a.minutes ?? Infinity) - (b.minutes ?? Infinity));
```

```python
shortest = sorted(guides, key=lambda g: (g["minutes"] is None, g["minutes"] or 0))
```

If a guide has no time, it goes to the end. Otherwise it would be the shortest one of all, and that's not really fair.

### Easiest first

Your code doesn't know that "beginner" is easier than "advanced", for it these are just words. So we give each one a number first:

```js
const rank = { beginner: 0, intermediate: 1, advanced: 2 };
const easiest = [...guides].sort((a, b) => (rank[a.difficulty] ?? 3) - (rank[b.difficulty] ?? 3));
```

```python
rank = {"beginner": 0, "intermediate": 1, "advanced": 2}
easiest = sorted(guides, key=lambda g: rank.get(g["difficulty"], 3))
```

### Recently checked

You want to be sure that a guide still works? Then take one that somebody checked not too long ago. The dates look like `2026-12-30`, with the year first, so you can sort them like normal text:

```js
const recent = guides
  .filter((g) => g.lastChecked !== null)
  .sort((a, b) => b.lastChecked.localeCompare(a.lastChecked));
```

```python
recent = sorted(
    (g for g in guides if g["lastChecked"]),
    key=lambda g: g["lastChecked"],
    reverse=True,
)
```

## Count

### Guides per topic

Which topic has the most guides? Let your code count them:

```js
const perTopic = {};
for (const g of guides) {
  for (const t of g.topics) perTopic[t] = (perTopic[t] ?? 0) + 1;
}
console.log(perTopic);
```

```python
from collections import Counter

per_topic = Counter(t for g in guides for t in g["topics"])
print(per_topic.most_common())
```

Don't be surprised if you add them all up and get more than {{guideCount}}. A guide with two topics gets counted twice.

### How long would all of it take?

Just for fun, how long would you need for every beginner game on the site?

```js
const games = guides.filter(
  (g) => g.topics.includes('Games') && g.difficulty === 'beginner' && g.minutes !== null,
);
const hours = games.reduce((sum, g) => sum + g.minutes, 0) / 60;
console.log(`${games.length} games, ${hours} hours`);
```

```python
games = [
    g for g in guides
    if "Games" in g["topics"] and g["difficulty"] == "beginner" and g["minutes"] is not None
]
hours = sum(g["minutes"] for g in games) / 60
print(len(games), "games,", hours, "hours")
```

If the author wrote "2-3 hours", we only count 2, so in real life it takes you even longer. But hey, you'd have a lot of games, wouldn't you?

## Do something with it

Now let's use all of this for something real. These are a bit longer, and some are only in one language, but you can copy them just like the others.

### A random guide

Can't decide? Then let your code decide for you:

```js
const pool = guides.filter((g) => g.difficulty === 'beginner');
const pick = pool[Math.floor(Math.random() * pool.length)];
console.log(pick.title, pick.url);
```

```python
import random

pool = [g for g in guides if g["difficulty"] == "beginner"]
pick = random.choice(pool)
print(pick["title"], pick["url"])
```

### A plan for your meeting

You have 90 minutes, and you want to fill them with web guides for beginners. This takes the shortest one first, and then keeps adding guides until there's no time left:

```python
time_left = 90
beginners = [
    g for g in guides
    if g["topics"][0] == "Web" and g["difficulty"] == "beginner" and g["minutes"]
]

for g in sorted(beginners, key=lambda g: g["minutes"]):
    if g["minutes"] <= time_left:
        print(g["minutes"], "min:", g["title"])
        time_left -= g["minutes"]

print(time_left, "minutes left")
```

It's not the smartest plan, because it only picks the short ones and never the long one that would fit perfectly. But it's a good start, and you can still swap some of them.

### A list for your README

Your club has a README and you want to put some guides in it? This gives you the five quickest CAD guides for beginners, already as Markdown, so you only have to paste it:

```js
const lines = guides
  .filter((g) => g.topics.includes('CAD') && g.difficulty === 'beginner' && g.minutes !== null)
  .sort((a, b) => a.minutes - b.minutes)
  .slice(0, 5)
  .map((g) => `- [${g.title}](${g.url}) (${g.time})`);

console.log(lines.join('\n'));
```

### Guides sorted into programs

And with this you get a box for every program, with its guides inside:

```js
const perProgram = {};
for (const g of guides) {
  const name = g.program?.name ?? 'No program';
  perProgram[name] ??= [];
  perProgram[name].push(g.title);
}
console.log(perProgram);
```

### A table for Google Sheets or Excel

Not everybody in your club likes code, and that's fine. So give them a table instead. This saves all the guides in a file called `guides.csv`, and you can import that into Google Sheets or Excel:

```js
import { writeFileSync } from 'node:fs';

const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const rows = [
  ['Title', 'Difficulty', 'Time', 'Link'],
  ...guides.map((g) => [g.title, g.difficulty, g.time, g.url]),
];
writeFileSync('guides.csv', rows.map((row) => row.map(cell).join(',')).join('\n'));
```

```python
import csv

with open("guides.csv", "w", newline="", encoding="utf-8") as file:
    table = csv.writer(file)
    table.writerow(["Title", "Difficulty", "Time", "Link"])
    for g in guides:
        table.writerow([g["title"], g["difficulty"], g["time"], g["url"]])
```

## What this doesn't cover

This page can't keep your list fresh, you have to do that yourself. If you download it once and then forget about it for a month, you'll miss every new guide, and that would be sad. So just get it again every now and then. Once a day is more than enough, and [How fresh is the data](/docs/api/how-fresh-is-the-data/) explains why.

And what if the download doesn't work? Then your code just crashes, because we never check for that here. If you run it yourself that's no problem, you see the error and try again. But a bot is all alone and nobody is watching it, so please teach it to look at `res.ok` first. You already did that in [Your first request](/docs/api/your-first-request/#test-it), remember?
