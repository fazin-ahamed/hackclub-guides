---
title: Difficulty and time
description: How to find out how hard your guide is and how long it takes, without guessing.
---

So you did your own guide once, it took you 25 minutes, and now you want to write `time: "25 minutes"` at the top? Yeah, please don't. You built this thing yourself, you know where every button is, of course you're fast. Somebody who opens that program for the first time needs the whole evening, and then they think they're bad at it (they aren't, your time was just wrong).

That's why every guide has a `difficulty` and a `time`, and why both of them are never about you. They're about a beginner.

## Who is a beginner?

Just imagine a friend who uses a computer every day and can install a program if you tell them how, but who has never used this tool and has maybe written three lines of code in their life. Whenever you're not sure about something on this page, ask yourself how that friend would do.

## How hard is it?

There are three levels, and it only matters what people already need to know:

| Level | Take it if |
| --- | --- |
| `beginner` | Your friend can do it without knowing anything. You explain every new word, and every step is one small thing. |
| `intermediate` | They need to know one thing already, like a bit of programming, CAD, electronics or the terminal, and they will probably have to fix a problem or two. |
| `advanced` | They need to know a lot of things at once, or one really hard one, like designing a PCB or writing firmware. They will have to find their own mistakes, and nobody can tell them where to look. |

It has nothing to do with how long your guide is. 50 easy steps are still `beginner`, and five minutes with a soldering iron aren't.

You can't decide between two of them? Then take the harder one. Nobody is mad when a guide is easier than they thought, but if it's harder, they just give up.

Your guide is harder than you want it to be? You can change that! Show people what they should see after every step, give them a file to start with, and explain the hard words, and suddenly an `intermediate` guide is one for beginners.

## How long does it take?

You don't have to guess, just go through your steps and add these up:

| What people do | Time |
| --- | --- |
| Click something, or copy and paste it | 1 minute |
| Write or change a few lines of code | 5 minutes |
| Make an account somewhere | 5 minutes |
| Install a program | 10 minutes |
| Put some hardware together, for every part of it | 15 minutes |
| Decide something on their own, like how it should look | 15 minutes |
| Build a whole part from nothing, like a 3D model or a circuit | 30 to 60 minutes |

Then add the time for reading (about 200 words in a minute) and the time where people just have to sit there and wait, like for a download or a 3D print.

There are also things you don't count. Everything that's optional, and the two weeks until the package with your parts finally arrives (please tell people about that one though, or they plan it for the weekend).

Now you have a number like 52 minutes, and nobody believes a number like that. So make it a nice one, like `"15 minutes"`, `"45 minutes"`, `"1.5 hours"` or `"5 hours"`. Some people will be a lot faster than others? Then you can also write `"2-3 hours"`, and the filters on our home page use the smaller number.

## What does that look like?

These are real guides from this site, so you can open them and compare yours with them:

| Guide | Difficulty | Time | Why |
| --- | --- | --- | --- |
| [{{guide:blink.title}}](/guides/blink/) | `{{guide:blink.difficulty}}` | {{guide:blink.time}} | You plug in a few parts and the code is already there. Most of the time goes into installing the program. |
| [{{guide:javascript-snake.title}}](/guides/javascript-snake/) | `{{guide:javascript-snake.difficulty}}` | {{guide:javascript-snake.time}} | It's long, but it explains every step, so it's still easy. |
| [{{guide:atari-breakout.title}}](/guides/atari-breakout/) | `{{guide:atari-breakout.difficulty}}` | {{guide:atari-breakout.time}} | You should already know a bit of JavaScript. |
| [{{guide:cpu-land-becoming-an-elf-lord.title}}](/guides/cpu-land-becoming-an-elf-lord/) | `{{guide:cpu-land-becoming-an-elf-lord.difficulty}}` | {{guide:cpu-land-becoming-an-elf-lord.time}} | It's really short, but try to explain that to your friend. |
| [{{guide:flight-controller.title}}](/guides/flight-controller/) | `{{guide:flight-controller.difficulty}}` | {{guide:flight-controller.time}} | You design a whole PCB and need to know a lot of things at once. |

Most of our guides are for beginners by the way, {{byDifficulty.beginner}} of {{guideCount}}, so there's nothing wrong with an easy one. And if you still don't know what to take, then give your guide to a real friend and look at the clock. That's better than every table on this page.
