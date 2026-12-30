---
title: "Wireless Split Keyboard: Layout and firmware"
description: Lay out both halves of your split keyboard on one board, join them with mousebites, and find the firmware.
authors:
  - { name: "koeg" }
  - { name: "Aarav J", github: "aaravjhamb" }
topics: [Hardware, CAD]
category: "Keyboards and macropads"
ysws: forge
difficulty: intermediate
time: "3 hours"
source: https://github.com/hackclub/forge/blob/main/guides/split-keyboard/guide.md
license: none
---

Your parts have footprints now, so this last part turns them into a board. Most of it works like the [Hackpad guide](/guides/hackpad/): place the parts, then route the tracks. Here's what's different when the keyboard comes in two halves.

This is how the finished board looks:

![The finished split keyboard board in KiCad, with both halves joined in the middle](https://cdn.hackclub.com/01a2b4a1-7451-743a-8888-720897170bf7/ac8bc9cfffae5f68557d8226a8db07c000685a9e_image.webp)

## Draw one half, then mirror it

If your two halves are symmetrical, you only need to draw the outline once.

1. Draw the outline of one half on the `Edge.Cuts` layer.
2. Select the whole outline and copy it.
3. Right-click the copy and pick **Flip Horizontal**.

Now you have two matching outlines, one for each hand.

## Join the halves with mousebites

Mousebites are rows of small holes that hold two boards together. You order the halves as one board, then snap them apart by hand.

1. Find two flat sides, one on each half, and put them next to each other.
2. Place the mousebite footprints from the last part between them.
3. Edit the outline on `Edge.Cuts` so it follows the template that the mousebite footprint shows.

![Two flat board edges joined by a mousebite footprint, with the outline running around it](https://cdn.hackclub.com/01a2b4a1-7d0a-703a-85fc-0a709512d49d/23e81cdffe61fe6fedf424bdde600486798ad084_image.webp)

Run the design rules check before you order. It finds gaps in the outline and tracks that aren't connected. Then [order your board](/guides/ordering-your-pcb/).

## The firmware

A wireless keyboard with this chip runs [ZMK](https://zmk.dev/docs). It takes a while to learn, but its own pages explain it well. Start with these two:

- [Install ZMK](https://zmk.dev/docs/user-setup) sets up a place for your keyboard's settings.
- [New keyboard shield](https://zmk.dev/docs/development/hardware-integration/new-shield) shows how to tell ZMK about your rows, columns and two halves.

## What this doesn't cover

This part has tips for the layout, not every click. It doesn't write the ZMK files for you, and there's no case.
