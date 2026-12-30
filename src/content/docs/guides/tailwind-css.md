---
title: "Build a website with Tailwind CSS"
description: "Style a page with Tailwind classes instead of writing CSS, including colours, spacing, grids and responsive layouts."
type: guide
authors:
  - { name: "Hack Club" }
source: "https://docs.google.com/presentation/d/e/2PACX-1vRzZoNoMDwq340x6XvRoZqSOLxQ2tJk3w-t1_hH9CI4XRNzF-34hydf4bZ1lEFX9gKyxp1ANrnfSxDR/pub"
topics: [Web]
languages: ["HTML", "CSS"]
ysws: grub
difficulty: beginner
time: "45 minutes"
finish: false
imported: true
changed: rewritten
---

Tailwind CSS is a set of ready-made style classes that you use in your HTML, so you don't need a separate CSS file. A styled button that would take several lines of CSS takes one line of classes.

## Install it

You need an `index.html` file. [Set up a web page](/docs/place-to-code/#a-web-page) shows you where to write it. This line in the `<head>` adds Tailwind:

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

It is Tailwind's *Play CDN*, which reads the classes on your page and makes the CSS for them in the browser. That is perfect for learning and small projects, but Tailwind's makers don't recommend it for a serious website: the [Play CDN page](https://tailwindcss.com/docs/installation/play-cdn) and the other installation guides there explain more.

Tailwind also resets the browser's usual styles, so a plain `<h1>` looks just like ordinary text until you give it classes.

## Containers

`container` limits the width at each breakpoint. `mx-auto` centres the container and `px-4` leaves space inside its edges.

```html
<div class="container mx-auto px-4">
  <!-- Content goes here -->
</div>
```

## Colours

Use `text-` followed by a colour and a shade for text, such as `text-blue-600`, and `bg-` for backgrounds. Shades run from `50` (very light) to `950` (very dark). See [all the colours](https://tailwindcss.com/docs/colors).

```html
<h1 class="text-blue-300">Blue text</h1>
<div class="bg-blue-300">Blue background</div>
```

## Text

```html
<h1 class="text-4xl">Big text</h1>
<h1 class="font-bold italic">Bold and italic</h1>
<h1 class="font-[Open_Sans]">A different font (import the font first)</h1>
```

## Padding and margins

`px-2` adds horizontal padding and `py-4` vertical padding. `pt-`, `pb-`, `pl-` and `pr-` set one side. Margins work the same way with `m`. By default, one spacing unit is `0.25rem`, usually 4px.

```html
<div class="px-2 py-4">Padding</div>
<div class="mx-2 my-4">Margin</div>
```

## Grids

Grid classes set columns, place items in them and control the gaps.

```html
<div class="grid grid-cols-4 gap-4">
  <div>01</div>
  <div>02</div>
</div>
```

## Responsive design

Responsive design makes a site look good on phones and computers. The prefixes `sm:`, `md:`, `lg:`, `xl:` and `2xl:` apply a class from that screen width up.

```html
<div class="p-4 sm:p-6 md:p-8 lg:p-10">…</div>
<div class="grid grid-cols-1 md:grid-cols-3">…</div>
```

The first uses more padding on wider screens. The second shows one column on phones and three from `48rem` (usually 768px) up.

## Put it together

Here is a whole page using everything above: a navigation bar, a heading, three cards and a footer. Copy it into `index.html` and open it, then make the window narrow and wide to watch the cards move.

```html title="index.html"
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sunny Plant Club</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  </head>
  <body class="bg-slate-100 text-slate-900">
    <nav class="bg-emerald-700 text-white">
      <div class="container mx-auto flex items-center justify-between px-4 py-3">
        <span class="text-xl font-bold">Sunny Plant Club</span>
        <a href="#plants" class="hover:underline">Plants</a>
      </div>
    </nav>

    <main class="container mx-auto px-4 py-8">
      <h1 class="text-4xl font-bold">Grow something</h1>
      <p class="mt-2 text-slate-600">Three easy plants to start with.</p>

      <div id="plants" class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div class="rounded-lg bg-white p-4 shadow-sm">
          <h2 class="text-xl font-bold">Basil</h2>
          <p class="mt-2">Likes a sunny windowsill and damp soil.</p>
        </div>
        <div class="rounded-lg bg-white p-4 shadow-sm">
          <h2 class="text-xl font-bold">Aloe vera</h2>
          <p class="mt-2">Wants bright light and very little water.</p>
        </div>
        <div class="rounded-lg bg-white p-4 shadow-sm">
          <h2 class="text-xl font-bold">Spider plant</h2>
          <p class="mt-2">Copes well if you forget about it for a while.</p>
        </div>
      </div>
    </main>

    <footer class="py-4 text-center text-sm text-slate-500">Made with Tailwind CSS</footer>
  </body>
</html>
```

Reading the classes:

- `flex items-center justify-between` puts the club's name and the link on one line, centred vertically, at opposite ends.
- `mt-6` is a top margin of 6 units, usually 24px. Spacing between things comes from classes like this.
- `rounded-lg` rounds the corners and `shadow-sm` adds a faint shadow, which together make a box look like a card.
- `hover:underline` applies only while the mouse is over the link. `hover:` works in front of other classes too, the same way `md:` does.

## Try it

Make the page your own: change the subject and colours, and add one more feature such as a sidebar or an FAQ. Check that it still works on a phone. To publish it, push to GitHub, open **Settings**, then **Pages**, and choose the `main` branch.

The [Tailwind documentation](https://tailwindcss.com/docs/) has a search bar for anything else.
