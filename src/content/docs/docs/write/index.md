---
title: Write a guide
description: How you get from "I built something cool" to your own guide on this site, step by step.
---

You built something cool last weekend, maybe a game or a little bot, and now your friends keep asking you how you did it? Then please don't explain it ten times, write a guide! You explain it once, and after that everybody in Hack Club can build it too (and you can just send your friends the link).

And no worries, you don't have to know how this site works. A guide is just one text file. It has a few lines about your guide at the top, and your steps under that. The format is called Markdown, and if you ever made something bold in Discord with `**`, you already know half of it.

## Which way is the best for you?

There are four ways to make a guide, and it doesn't matter which one you take, in the end it's always the same file:

| Way | Take it if |
| --- | --- |
| [The script](#with-the-script) | You have the project on your computer. It asks you a few questions and makes the file for you, so you can't really do anything wrong. |
| [By hand](/docs/write/templates/#by-hand) | You don't like scripts. Then you copy one of our templates yourself. |
| [On GitHub](#only-in-your-browser) | You don't want to install anything. |
| [Just a link](#your-guide-is-already-somewhere-else) | Your guide is already on your own site, and we should only link to it. |

You don't know which one to take? Then take the script.

## With the script

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) (version 22 or newer) for this, and a GitHub account.

### 1. Get your own copy

Open [our repository](https://github.com/fazin-ahamed/hackclub-guides) on GitHub and click **Fork**. Now you have your own copy, and you can't break anything in ours. Then download it and install everything it needs:

```sh
git clone https://github.com/YOUR-NAME/hackclub-guides.git
cd hackclub-guides
npm install
```

You only have to do this once.

### 2. Make the file

```sh
npm run new-guide
```

Now it asks you for the title, how long it takes, how hard it is and so on. Did you type something that doesn't work, like a topic we don't have? Then it tells you and asks again. At the end you have a new file in `src/content/docs/guides/`, and it already has all the headings in it.

You're not sure how hard your guide is? Please check out [Difficulty and time](/docs/write/difficulty-and-time/), there we explain how you find that out.

### 3. Write it

Open the file in [VS Code](https://code.visualstudio.com) and write your steps under the headings. Write it like you would explain it to a friend who sits next to you and has never done this before. These pages help you when you get stuck:

- [Writing style](/docs/write/style/): how to write so that people actually read it.
- [Format the text](/docs/write/formatting/): headings, code, tables and all the other stuff.
- [Pictures, videos and files](/docs/write/media/): how to add them, and some you can even play with.
- [Front matter](/docs/write/front-matter/): what all the lines at the top mean.

### 4. Look at it

```sh
npm run dev
```

Open `http://localhost:4321` in your browser and search for your guide. That's how it will look on the real site. You can keep it open while you write, because it updates when you save.

Then do your own guide once from the start, and only do what's written there. You will find at least one step that you forgot (everybody does).

### 5. Send it to us

Put it on GitHub and open a pull request:

```sh
git checkout -b my-guide
git add .
git commit -m "Add my guide"
git push -u origin my-guide
```

Git now shows you a link, and behind it you can open the pull request. There's a short [checklist](/docs/write/checklist/) in it, so please go through it before somebody looks at your guide.

After that the site gets built once as a test. It's red? Then click on it, and it tells you which file has a problem and what's missing. Fix it, push again, and it tries again. And when it's green and somebody from us has read it, your guide goes live. Cool, right?

## Only in your browser

1. Open the [guides folder](https://github.com/fazin-ahamed/hackclub-guides/tree/main/src/content/docs/guides) on GitHub.
2. Click **Add file**, then **Create new file**. GitHub asks you to fork the repository first, so just say yes. Then call your file `your-guide.md`.
3. Copy the lines for the top from [Front matter](/docs/write/front-matter/) and the headings from a [template](/docs/write/templates/).
4. Write your guide and click **Commit changes**, then **Propose changes**. After that GitHub shows you the button for the pull request.

The only problem is that you can't see how it looks before you send it. So please read it twice.

## Your guide is already somewhere else?

Then you don't have to copy it. Run `npm run new-guide` and say yes when it asks you if your guide is on another site. It makes a card for it on our home page, and when somebody clicks on it, they land on your page.

## You don't know what to write about?

Then take an old guide and just do it, step by step. At some point something won't look like it does in the guide anymore, because buttons move all the time. Fix that, and you already helped everybody who comes after you. [Update a guide](/docs/write/update/) shows you how.

Or you look if your idea is already there. [Search for it](/#guides) first, because two guides about the same thing don't help anybody.

## You run a YSWS?

Then your program gets its own page here, with your logo and all of your guides on it. It's one file in `src/content/docs/ysws/`, and your pictures go into `public/programs/`. Just copy [the one from TTY](https://github.com/fazin-ahamed/hackclub-guides/blob/main/src/content/docs/ysws/tty.mdx) and change what's in there. [Programs](/docs/website/programs/) explains every line of it.

## What this doesn't cover

You want to change the site itself, and not just a guide? Then please check out the [Website guide](/docs/website/). And if you're still not sure if your idea is a good one: if you had fun building it, somebody else will too.
