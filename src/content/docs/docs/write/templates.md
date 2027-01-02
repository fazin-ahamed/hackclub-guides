---
title: Start from a template
description: Two templates with all the headings already in them, and how to pick the right one for your guide.
---

So you finally want to write your guide, you open an empty file, and then you sit there for 20 minutes and look at it? Yeah, we have all been there, the start is always the worst part. That's why we made two templates for you. They already have all the headings in them, and under each one there's a little note that tells you what to write there, so you only have to fill it in.

## Which one do you need?

There are only two of them, so this won't take long. Just ask yourself one question: do people have something at the end that they built?

- **Yes, they do:** then you need `build`. It's for games, bots, keyboards and everything else you can show to your friends, so it's the right one for almost every guide here. You're not sure? Then just take this one.
- **No, but they understand something now:** then you need `reference`. It's for guides that explain something, like how Git commits work, or a list of commands you will always come back to.

And this is what you find in them:

| Template | Headings |
| --- | --- |
| [`build.md`](https://github.com/fazin-ahamed/hackclub-guides/blob/main/.github/templates/build.md) | What you'll build, What you need, Steps, Test it, What this doesn't cover, What's next, Credits |
| [`reference.md`](https://github.com/fazin-ahamed/hackclub-guides/blob/main/.github/templates/reference.md) | What it is, Why it matters, How it works, What this doesn't cover, Words to know, Try it, Common mistakes, What to read next, Credits |

That looks like a lot, but don't worry, you don't have to use all of them. A heading makes no sense for your guide? Then just delete it, nobody will be mad at you.

There's one more difference between them. At the end of a `build` guide people get a card that says "You built it", and a `reference` guide doesn't have that (because you didn't build anything, sorry).

## With the script

You're using the script from [Write a guide](/docs/write/#with-the-script)? Great, then you're already done here! It asks you which template you want and puts it into your new file for you.

You already know which one you need and don't want to get asked? Then you can just tell it right away:

```sh
npm run new-guide -- --template reference
```

## By hand

You would rather do it yourself? No problem, it's only four steps:

1. Create a new file in `src/content/docs/guides/` and give it a short name, like `weather-station.md`. That name ends up in the address of your guide, so please don't call it `test2-final.md`.
2. Copy the lines for the top from [Front matter](/docs/write/front-matter/) and change them, so they fit your guide. You took the `reference` template? Then also add a line with `finish: false`, that's what turns off the "You built it" card.
3. Open your template and copy everything into your file, starting at the first `##`.
4. Write your guide, and delete the notes when you don't need them anymore. They look like this: `<!-- a note -->`.

Nobody can see these notes on the site, so nothing breaks if you forget one. But please delete them anyway, because the next person who wants to fix something in your guide would be really confused.

## Keep it small

Here's the best advice I can give you: make your guide smaller than you want to. Most guides that nobody finishes have the same problem, they try to teach you everything at once. "Learn JavaScript" isn't a guide, that's a whole course. But "Make a button that counts your clicks" is a great one, because you can finish it in one evening and then show it to everybody.

You're not sure if yours is too big? Then try to say in one sentence what people have at the end, without using the word "and". It doesn't work? Then you probably have two guides there, and that's not a bad thing at all. Just make two short ones and link them, people are much more likely to finish those (and it looks like you did twice the work, win-win).

## What this doesn't cover

You want to see what a finished guide looks like, and not only the headings? Then please check out [A complete example](/docs/write/example/), there we go through a whole one.

Your club writes lots of guides that all look the same, and you want your own template for that? That works too. Put it into `.github/templates/` and add it to `scripts/new-guide.mjs`, right next to the other two.
