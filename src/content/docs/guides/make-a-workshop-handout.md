---
title: "Make a workshop handout"
description: "A little Python script that makes a list of short beginner guides, ready to print for your next club meeting."
type: guide
authors:
  - { name: "jeremy341", github: "jeremy341" }
license: "MIT"
topics: ["Web", "Clubs"]
category: "Workshops API"
order: 4
languages: ["Python"]
tags: ["api", "print", "club meeting"]
difficulty: beginner
time: "30 minutes"
live_numbers: true
build_next: ["get-told-about-new-guides"]
---

It's the night before your club meeting, and then you remember that new people are coming tomorrow. What should they build? You could go through the whole site now and copy the links one by one. Or you let Python do it and go to sleep (work smart, not hard).

## What you will build

A Python script that makes a page with short beginner guides about one topic, like hardware. You print that page and put it on the table, and everybody can pick something and tick it off when it's done.

## What you need

Only Python and [a place to write code](/docs/place-to-code/#python). You don't have to install anything else, everything we use already comes with Python.

## 1. Get the guides

Create a file called `handout.py` and put this in it:

```python title="handout.py"
import json
import sys
from html import escape
from urllib.request import urlopen

topic = sys.argv[1] if len(sys.argv) > 1 else "web"

with urlopen(f"https://workshops.hackclub.com/api/v1/guides/by-topic/{topic}.json") as answer:
    guides = json.load(answer)["guides"]

print(f"Found {len(guides)} guides about {topic}")
```

Now run it and write the topic behind it:

```sh
python3 handout.py hardware
```

You're on Windows? Then it's `py handout.py hardware`. It should tell you that it found {{topic:hardware.guideCount}} guides, or a few more if somebody wrote a new one.

The topic is always in small letters, so `hardware` and not `Hardware`. You don't know which ones we have? They're all in [topics.json](/api/v1/topics.json), just look for the `slug`.

## 2. Keep the short ones

Nobody reads a list with {{topic:hardware.guideCount}} guides on it, so let's only keep the ones for beginners. Put this at the end of your file:

```python title="handout.py"
easy = [g for g in guides if g["difficulty"] == "beginner"]

# The shortest ones first, and the ones without a time at the end.
easy.sort(key=lambda g: (g["minutes"] is None, g["minutes"] or 0))
easy = easy[:10]
```

Why do we need this weird line with `sort`? Some guides don't have a time, and Python can't compare nothing with a number, so it would just crash. This way those guides go to the end, and everybody is happy.

We also stop after 10 guides, because that's how much fits on about one page. Your club is bigger? Then just change the number.

## 3. Make the page

Now we only need something that you can print. Put this at the end too:

```python title="handout.py"
rows = ""
for g in easy:
    link = g["external"] or g["url"]
    rows += f"""
<li>
  <b>{escape(g["title"])}</b> ({g["time"] or "no time given"})<br>
  {escape(g["description"])}<br>
  <small>{escape(link)}</small>
</li>"""

page = f"""<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>What do you want to build today?</title>
<style>
  body {{ font-family: sans-serif; max-width: 700px; margin: 24px auto; }}
  ul {{ list-style: "☐  "; }}
  li {{ margin-bottom: 14px; break-inside: avoid; }}
</style>
<h1>What do you want to build today?</h1>
<ul>{rows}
</ul>
</html>"""

name = f"{topic}-handout.html"
with open(name, "w", encoding="utf-8") as file:
    file.write(page)

print(f"Done! Open {name} in your browser.")
```

Run it again, and there's a new file called `hardware-handout.html` next to your script. Open it in your browser and press `Ctrl` + `P` (or `Cmd` + `P` on a Mac) to print it. Cool, right?

And what's this `escape` for? Some titles have a `<` or a `&` in them, and your browser would think that's HTML. With `escape` it just shows them like normal text.

## Nobody wants to type a link

Yeah, I know, typing a long link from a piece of paper is no fun. So put a QR code next to it! Open [all the beginner guides about hardware](/?topic=Hardware&level=beginner#guides) in Chrome, right-click on the page and choose **Create QR Code for this page**. Print that too, and everybody can just scan it with their phone.

## Test it

- **It says `HTTP Error 404`?** Then there's a typo in your topic. Look it up in [topics.json](/api/v1/topics.json).
- **It says `CERTIFICATE_VERIFY_FAILED` on your Mac?** Open the Python folder in your Applications and double-click on **Install Certificates.command**, and then run your script again.
- **The list is really short, or even empty?** Then there aren't many guides for beginners in it, `bots` is like that. Take another topic, or change `"beginner"` to `"intermediate"`.

Please also read through the list yourself before you print it 20 times. The script only looks at the time, so it doesn't know if you have the parts for it at your club.

## What's next?

You have a meeting about only one program, like Sprig? Then change `by-topic` to `by-program` in the address and run `python3 handout.py sprig`. Done, now you have a handout with only Sprig guides.

## What this doesn't cover

The handout only knows what was there when you ran the script, so make a new one before every meeting. And it doesn't tell you how to run the meeting itself. We have guides for clubs for that, so please check out [the Clubs guides](/?topic=Clubs#guides).
