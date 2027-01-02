---
title: A complete example
description: One small guide from top to bottom that you can copy, and why every part of it looks the way it does.
---

So you have read all of these pages about how to write a guide, and now you would just like to see one that's finished? Fair, I would have scrolled down to the example first too. Here's a whole guide from the first line to the last one. It's a really small one, we only make an LED blink, but it has everything in it that a big one needs.

You can copy all of it, put it into your own file and then swap our words for yours until nothing of the LED is left. Nobody will call that cheating, that's literally what it's here for.

## The guide

````md
---
title: "Blink an LED"
description: "Make a light turn on and off with a Raspberry Pi Pico and seven lines of Python."
type: guide
authors:
  - name: "Orpheus"
    github: "orpheus"
ysws: forge
topics: ["Hardware"]
languages: ["Python"]
difficulty: beginner
time: "30 minutes"
last_checked: 2026-12-18
---

## What you'll build

You want to get into hardware, but you have no idea where to start? Then start with one
single light. At the end you have a red LED that turns on and off by itself, and you
wrote the code that tells it to. It sounds like nothing, but every robot out there is
really just this with more parts.

![a red LED glowing on a breadboard next to a Pico](./led-on.png "The LED after step 3")

## What you need

- A Raspberry Pi Pico with [MicroPython](https://micropython.org/download/RPI_PICO/) on it, and a USB cable
- One red LED and a 220 Ω resistor
- Two jumper wires and a breadboard

You have never used a breadboard? No worries, [this guide](/guides/led-circuit-with-a-button/)
shows you how the holes are connected.

## Steps

### 1. Connect the LED

An LED has a long leg and a short leg, and it only works in one direction. Use a wire to
connect the long leg to the pin called GP15. Then put the resistor between the short leg
and a pin called GND.

### 2. Write the code

Make a new file called `main.py` and paste this into it:

```python title="main.py"
from machine import Pin
from time import sleep

led = Pin(15, Pin.OUT)
while True:
    led.toggle()
    sleep(1)
```

### 3. Run it

Save the file on your Pico and run it. Your LED now turns on for one second, then off for
one second, and it does that until you unplug it.

:::caution
Your LED stays dark? Then turn it around, the long leg is probably on the wrong side.
:::

You got stuck with the wires? Then watch [the video](https://youtu.be/VIDEO_ID), there you
can see every one of them.

## Test it

Change `sleep(1)` to `sleep(0.2)` and run it again. Your LED should now blink five times
faster. It does? Then congrats, you just programmed real hardware!

## What this doesn't cover

This only works on a Pico. Other boards have different names for their pins.

## What's next

Add a second LED and let them take turns, and you almost have a police car.

## Credits

The idea comes from the Blink example that every Arduino has.
````

## Why does it look like this?

That's it, that's a whole guide! Everything in there has a reason, and here's the short version:

- **The lines at the top** tell our site what your guide is about. You need `title`, `topics`, `difficulty` and `time`, and [Front matter](/docs/write/front-matter/) explains all the others.
- **What you'll build** comes first and has a picture, because nobody wants to find out at step 20 what it was all for.
- **What you need** comes before the steps, so nobody is sitting there at step 3 without a resistor while all the shops are closed.
- **Every step** ends with what you should see now. Your LED isn't on? Then you know that the mistake is in this step and not somewhere in the last ten.
- **The yellow box** is for the one mistake that everybody makes. Please don't put one under every step, or people read them like the terms of service (so not at all).
- **The video link** is in the middle of a sentence, so you get the sentence and the player. [Pictures, videos and files](/docs/write/media/) shows you more of that.
- **Credits** is for everybody whose stuff you used, that's just fair.

## Before you copy it

Three things in there aren't real, so please change them: the picture `./led-on.png`, the `VIDEO_ID` in the link, and `Orpheus`, because sadly our dinosaur didn't write your guide.

You want to explain something and not build it? Then you need other headings, and you can find them in [Start from a template](/docs/write/templates/).
