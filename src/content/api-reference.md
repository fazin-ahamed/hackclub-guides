Hi! This is the whole API of Hack Club Workshops on one page. You get every guide, every YSWS program and every topic from it, it's free, and you don't need a key. Press **Test** on any of them and you see the real answer, right here in your browser.

You're new to APIs? Then please start with [Your first request](/docs/api/your-first-request/), it explains everything slowly.

## Getting started

Everything is a `GET`, and everything you get back is JSON.

```js
const api = 'https://workshops.hackclub.com/api/v1';
const res = await fetch(`${api}/guides.json`);
const { guides } = await res.json();
```

The lists always look the same. `count` tells you how many there are, and `generatedAt` when the site was last built. A field that has nothing in it is `null` or `[]`, but it's always there.

## Filtering

There are no parameters like `?topic=web` and no pages, a list always gives you everything at once. So you filter it in your own code:

```js
const short = guides.filter(
  (g) =>
    g.difficulty === 'beginner' &&
    g.minutes !== null &&
    g.minutes <= 60,
);
```

There are lots more of these in [Filtering and sorting recipes](/docs/api/recipes/).

## Limits

We don't count your requests. But the data only changes when the site gets rebuilt, so once a day is enough. Ask `stats.json` first, it's tiny, and only download the big files if `generatedAt` changed.

It also works from a web page, every site is allowed to read it.

## Errors

A wrong address gives you a `404` with a web page in it, not with JSON. So check the status before you read the answer.

## Versions

In `v1` we only add things. We never rename or delete a field, so your code keeps working.
