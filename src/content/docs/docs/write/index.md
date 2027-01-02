---
title: Write a guide
description: How you get from "I built something cool" to your own guide on this site, step by step.
---

So you built something cool, maybe a game or a little bot, and now everybody in your club keeps asking you how you did it? Great, then you're exactly the person we're looking for! You could explain it to every single one of them (have fun with that), or you write one guide, send everybody the link and finally have your peace. And the best part is that everybody else in Hack Club can build it too.

You have never written a guide before and have no idea how this site works? No worries, you don't have to. A guide is really just one text file, with a few lines about your guide at the top and all of your steps under that. It's written in Markdown, which sounds complicated, but if you ever put `**` around a word in Discord to make it bold, then congrats, you already know how to write Markdown.

## Which way is the best for you?

There are four ways to make a guide, and at the end you always get the same file, so just take the one you like the most:

| Way | Take it if |
| --- | --- |
| [The script](#with-the-script) | You want the easiest one. It asks you a few questions and then makes the whole file for you. |
| [By hand](/docs/write/templates/#by-hand) | You don't trust scripts and would rather copy one of our templates yourself. |
| [In your browser](#only-in-your-browser) | You don't want to install anything, or you're on a school computer that doesn't let you. |
| [Just a link](#your-guide-is-already-somewhere-else) | You already have a guide on your own site, and you only want people to find it here. |

You still don't know which one to take? Then I would advise you to use the script, it does all the boring parts for you (we hackers are lazy, right?).

## With the script

For this one you need a GitHub account, and [Git](https://git-scm.com) and [Node.js](https://nodejs.org) (version 22 or newer) on your computer. You have both of them? Then let's start!

### 1. Get your own copy

First you need your own copy of the site, so you can change whatever you want without breaking ours. Open [our repository](https://github.com/fazin-ahamed/hackclub-guides) on GitHub and click **Fork**, and then download your copy and install everything it needs:

```sh
git clone https://github.com/YOUR-NAME/hackclub-guides.git
cd hackclub-guides
npm install
```

Just swap `YOUR-NAME` for your GitHub name. You only have to do this once, so for your next guide you can skip this step (and there will be a next one, trust me).

### 2. Make the file

Now comes the script, and you start it with this:

```sh
npm run new-guide
```

It asks you for the title, how long your guide takes, how hard it is and a few more things like that. You typed something that doesn't work, like a topic we don't have? No problem, it just tells you what's wrong and asks you again. When it's done, you have a new file in `src/content/docs/guides/` with all the headings already in it, so you never have to look at an empty page.

You're not sure how hard your own guide is? Yeah, that one is difficult, because everything looks easy when you already know how it works. So please check out [Difficulty and time](/docs/write/difficulty-and-time/), it explains how to rate your guide.

### 3. Write it

This is the most important part, and also the most fun one. Open your file in [VS Code](https://code.visualstudio.com) and write down your steps under the headings. Just imagine that your friend sits next to you and has never done this before, and then write what you would tell them. It doesn't have to sound smart, it has to sound like you.

You will probably get stuck at some point, and that's what these pages are for:

- [Writing style](/docs/write/style/): how to write a guide that people actually want to read.
- [Format the text](/docs/write/formatting/): how to add headings, code, tables and everything else.
- [Pictures, videos and files](/docs/write/media/): how to add them, and there are even some you can play with.
- [Front matter](/docs/write/front-matter/): what all of these lines at the top of your file mean.

### 4. Look at it

You want to see what your guide looks like? Of course you do! Start the site on your own computer:

```sh
npm run dev
```

Then open `http://localhost:4321` in your browser and search for your guide. It looks exactly like it will on the real site, and every time you save your file, the page updates by itself. Cool, right?

And now please do something that almost nobody does: build your own project again, and only do what's written in your guide. I promise you, you will find at least one step that you forgot, because for you it was obvious (happens to all of us).

### 5. Send it to us

You're happy with it? Great, then let's get it on the site! Put your guide on GitHub with these four lines:

```sh
git checkout -b my-guide
git add .
git commit -m "Add my guide"
git push -u origin my-guide
```

Git now shows you a link in the terminal. Open it, and there you can create your pull request, which is just a nice way of asking us "hey, can you add this please?". There's a short [checklist](/docs/write/checklist/) in it, so please go through that one first, it saves both of us a lot of time.

After that GitHub tries to build the site with your guide. You got a red cross? No worries, that happens to everybody, us included. Just click on it, and it tells you which file has a problem and what it is. Fix it, push again, and it tries one more time. And as soon as it's green and somebody from us has read it, your guide is live and everybody can build your project!

## Only in your browser

You don't want to install anything? No problem, GitHub can do all of it right in your browser:

1. Open [the folder with all the guides](https://github.com/fazin-ahamed/hackclub-guides/tree/main/src/content/docs/guides) on GitHub.
2. Click **Add file**, then **Create new file**. GitHub asks you to fork the repository first, so just say yes. Then give your file a name, like `my-cool-project.md`.
3. Copy the lines for the top from [Front matter](/docs/write/front-matter/) and the headings from one of our [templates](/docs/write/templates/).
4. Write your guide and click **Commit changes**, then **Propose changes**. After that GitHub shows you the button for your pull request.

There's only one downside, you can't see what your guide looks like before you send it. So please read through it twice, or you just open a [Space](/docs/place-to-code/#open-a-space) and write it in there first.

## Your guide is already somewhere else?

You already wrote it on your own blog or site? Then please don't copy all of it, that would be a lot of work for nothing. Just run `npm run new-guide` and say yes when it asks you if your guide lives on another site. Your guide then gets its own card on our home page like all the others, and when somebody clicks on it, they land on your site.

## You don't know what to write about?

Then I would advise you to start with a guide that's already here. Pick one that looks fun and build it, step by step, and at some point you will find something that's wrong, because programs change all the time and buttons love to move somewhere else. Fix that, and you just helped everybody who comes after you (and you have a cool project now). [Update a guide](/docs/write/update/) shows you how to do that.

You have an idea, but you're not sure if we already have it? Then just [search for it](/#guides) first. There's already one like that? Then make that one better, because nobody knows which one to pick when there are two about the same thing.

## You run a YSWS?

Great, then your program can get its own page here, with your logo, your colors and all of your guides in one place! For that you need one file in `src/content/docs/ysws/`, and your pictures go into `public/programs/`. The easiest way is to copy [the file from TTY](https://github.com/fazin-ahamed/hackclub-guides/blob/main/src/content/docs/ysws/tty.mdx) and change everything that's in there. [Programs](/docs/website/programs/) explains what each line does.

## What this doesn't cover

You want to change the site itself and not only add a guide? Then please check out the [Website guide](/docs/website/), it shows you how everything is put together.

And if you're still sitting there and wondering if your project is good enough for a guide: yes, it is. You had fun building it, so somebody else will too, and we would love to read it!
