---
title: Tips and troubleshooting
description: What the error messages mean, and what to do about empty fields, wrong addresses and old data.
---

Your program worked fine yesterday, and today it only gives you a red error message you don't understand (same). We all know this feeling. But no worries, with this API it's almost always one of the same few problems, and most of them are fixed in a minute. So let's find yours.

## What does your error mean?

Look for your error in this list first:

| What you see | What it means |
| --- | --- |
| `Unexpected token '<'` | You got a web page and not JSON, so there's most likely [a typo in the address](#wrong-address). |
| `HTTP Error 404: Not Found` | The same thing, just in Python. |
| `guides.filter is not a function` | You used the whole answer. The list is inside of it, so write `data.guides`. |
| `Cannot read properties of null` | You wanted something from [an empty field](#empty-fields), like the name of a program when the guide has none. |
| `'NoneType' object is not subscriptable` | The same thing, just in Python. |
| `undefined` where the title should be | There's no field with that name. Please check it in [What a guide looks like](/docs/api/guides/), it's `title` and not `name`. |
| `fetch failed` or `urlopen error` | Your program [couldn't reach the site](#no-connection) at all. |

It's not in there? Then just keep reading, maybe one of these is your problem.

## Empty fields

Not every guide has everything. Some have no program, many have no video, and nobody has to write down how long a guide takes. Then you get `null`, or an empty list `[]`, and if your code doesn't expect that, it breaks. And the great part is that it works with one guide, and then the next one has no program. Cool, right? More work for you.

So give your code something to say when there's nothing:

```js
const program = guide.program?.name ?? 'No program';
const languages = guide.languages.join(', ') || 'No language';
```

The `?.` stops if there's no program, and the `??` or `||` puts your own text there. In Python you can do the same with `if`:

```py
program = guide["program"]["name"] if guide["program"] else "No program"
languages = ", ".join(guide["languages"]) or "No language"
```

Be extra careful with `minutes`. JavaScript thinks that `null <= 60` is true, so a guide without a time suddenly counts as a quick one, and you don't even get an error. The [recipes](/docs/api/recipes/) show you how to do it right. And if you want to know which fields can be empty, [What a guide looks like](/docs/api/guides/) has a list of all of them.

## Wrong address

If the address is wrong, you get a 404, and that's the normal "Page not found" page of our site. Your code wanted JSON, so it has no idea what to do with that. Open the address in your browser, then you see it right away. Most of the time it's one of these:

- **The `.json` is missing:** it's `/api/v1/stats.json`, and not `/api/v1/stats`.
- **There's a capital letter:** it's `topics/hardware.json`, and not `topics/Hardware.json`.
- **The slug is wrong:** the slug of a guide is `guides/atari-breakout`, but in the address you only write `guides` once, so `/api/v1/guides/atari-breakout.json`.

The address is right and it still gives you a 404? Then maybe somebody renamed or deleted the guide. Look for it in [`guides.json`](/api/v1/guides.json), and if it's not in there, it's gone. That's also why your code should always check if it worked, and [Your first request](/docs/api/your-first-request/#test-it) shows you how.

## Old data

You know that there's a new guide, but you haven't gotten it yet? Be patient and wait a few minutes first, because the site has to be built again. And if your program keeps its own copy, just delete it and try again. [How fresh is the data](/docs/api/how-fresh-is-the-data/) explains why that happens, and how your copy updates itself.

## No connection

Sometimes it's not your code and not us, it's just the Wi-Fi. If you started the program yourself, simply run it again. But a bot has to help itself when you're asleep, so let it wait a bit and try again:

```js
async function getWithRetry(url) {
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      console.log(`Try ${i}: the site answered ${res.status}`);
    } catch {
      console.log(`Try ${i}: no connection`);
    }
    if (i < 3) await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return null;
}

const stats = await getWithRetry('https://workshops.hackclub.com/api/v1/stats.json');
console.log(stats ? stats.guideCount : 'It did not work, use your old copy');
```

It tries three times and waits five seconds in between. If it still doesn't work, you get `null`, and then your bot can just use the copy from last time.

## From a web page

You want to use the API on your own website (I can't possibly imagine why, but sure)? Normally a browser doesn't let a page read data from a different site, and then you get a CORS error in the console. Our API allows it for every site, so you don't have to do anything for that.

You still get a CORS error? Then please check the address first. It has to start with `https://workshops.hackclub.com/api/v1/`, or be the `markdown` address of a guide, because the normal pages of our site don't allow this. If you want to see it yourself, ask for it in the terminal:

```sh
curl -sI https://workshops.hackclub.com/api/v1/stats.json
```

Somewhere in there you should see `access-control-allow-origin: *`, and the star means that every site is allowed.

Nothing happens at all, not even an error? Press <kbd>F12</kbd> (<kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a Mac) and open **Console**, because on a web page the errors are hiding in there.

## What this doesn't cover

You tried everything and it still doesn't work? Or you found something in the data that's just wrong? Then please [open an issue on GitHub](https://github.com/fazin-ahamed/hackclub-guides/issues) and tell us which address you used and what you got. You're not annoying us with that, maybe you found a real bug (and then we have to say thanks).
