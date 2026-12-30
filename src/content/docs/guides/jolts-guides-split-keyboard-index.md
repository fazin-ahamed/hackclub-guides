---
title: Wireless Split Keyboard
description: Design a wireless split keyboard PCB in KiCad, from libraries and schematic onward.
topics: [Hardware, CAD]
difficulty: intermediate
time: "8 hours total"
source: https://github.com/hackclub/jolts/blob/main/content/guides/split-keyboard/index.mdx
license: none
finish: false
---
Hii! Do you not want to get carpal tunnel? Or just think that split
keyboard are cool? Then you are in the right place!

In this guide you will be learning how to make a wireless split keyboard.

This guide is meant to be an extension to the
[hackpad guide](https://hackpad.hackclub.com/guide), so if you are a
total beginner to keyboards/electronics, read that first, and then come
back here :)

In this tutorial we are going to use the same form factor board as in
the hackpad tutorial, but with different internals. Instead of a rp2040
it has a nrf52840 chip inside, which has wireless capabilities.

If you want to dive a little bit deeper before starting, Joe Scotto has
some good videos on
[how keyboards work](https://www.youtube.com/watch?v=7LyziNdFlew&list=PLBD2IS_t_iWZDMdG_ZF57x9Ebm3kxKqxF)
and on
[how KiCad works](https://www.youtube.com/watch?v=8WXpGTIbxlQ&list=PLBD2IS_t_iWZDMdG_ZF57x9Ebm3kxKqxF&index=2).

This guide is made by @koeg on Slack, so if you have any questions about
this ask in the [Hack Club Slack](https://hackclub.com/slack/) and tag me. The source files of this project
can be found in this [repo](https://github.com/mito-keyboard/mito-simplified).

:::caution[Hot iron, real fumes]
Solder in a ventilated space and put the iron in its stand every time it
leaves your hand. If SMD is new to you, spend fifteen minutes with
soldering iron first - the 1N5819 SOD-123 diodes are
small.
:::

## The parts

1. [Install libraries](/guides/jolts-guides-split-keyboard-01-libraries/)
2. [Schematic and matrix](/guides/jolts-guides-split-keyboard-02-schematic/)
3. [Footprints](/guides/jolts-guides-split-keyboard-03-footprints/)
4. [Layout and firmware](/guides/jolts-guides-split-keyboard-04-layout-and-firmware/)
