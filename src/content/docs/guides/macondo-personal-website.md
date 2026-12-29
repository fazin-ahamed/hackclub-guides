---
title: "Build a personal website with Tailwind"
description: "Write a personal page with HTML, style it with Tailwind and describe it in a README."
type: guide
authors:
  - { name: "Echo" }
source: "https://macondo.hackclub.com/docs/personal-website"
ysws: macondo
topics: [Web]
languages: ["HTML", "Tailwind CSS"]
difficulty: beginner
time: "1 hour"
finish: false
imported: true
changed: improved
---

Make a folder for your site and save your page as `index.html`. Open it in a browser. **Save and refresh** after each change. Try the full-page examples in a separate file called `practice.html` so you don't overwrite your own work. You'll need an internet connection to load Tailwind.

## HTML structure

By the end of this tutorial you'll have built your own site like this: a personal page you can actually share with your friends and family. Every webpage is made of HTML and CSS, and you'll shape each piece of yours yourself as we go.

Start with this:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Portfolio</title>
  </head>
  <body>
    <h1>My Portfolio</h1>
    <p>This is a website I can show off to friends and family. It has info about me, my projects, and how to get in touch.</p>
    <img src="https://placecats.com/300/200" alt="A cute cat" width="300">
  </body>
</html>
```

1. Try deleting the `<p>...</p>` line. Save and refresh. What disappears?
2. Now add a `<p>` tag back between `<body>` and `</body>` with some text. For example: `<p>Hello, I like building things!</p>`

The paragraph disappears, but the heading and image stay put. Everything inside `<body>` is what the visitor sees. When you put the paragraph back and refresh, the browser reads and displays the new text.

### HTML pages are made up of tags like these:

- `<!DOCTYPE html>`: tells the browser "this is an HTML5 document"
- `<html>`: the root element that wraps everything
- `<head>`: the part of the page that holds info ABOUT the site, not stuff people see. The page title, the language, and links to stylesheets all go here. Think of it as the settings area the browser reads before drawing anything.
- `<body>`: everything the visitor actually sees on the page
- `<h1>`: a heading, the biggest, boldest text on the page
- `<p>`: a paragraph of regular text
- `<img>`: an image that uses a `src` attribute to point to a picture

### Now on your own page

Start `index.html` with this page. Change the text inside the paragraph to something about you.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Page</title>
  </head>
  <body>
    <p>Hello world!</p>
  </body>
</html>
```

Learn more:

- [MDN: HTML basics](https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics)

## Add content

Headings make text bigger and bolder. Here's a page showing different heading sizes alongside regular paragraph text.

Start with this:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Biggest heading</h1>
    <h2>Second biggest</h2>
    <h3>Medium heading</h3>
    <h4>Smaller heading</h4>
    <p>This is a paragraph. It's the basic way to add text to a page.</p>
    <p>You can have as many paragraphs as you want!</p>
  </body>
</html>
```

1. Change `<h1>` and `</h1>` to `<h5>` and `</h5>`. Compare how the sizes change.
2. Change one of the `<p>` tags into any heading size (`<h1>` through `<h6>`).

When you changed `<h1>` to `<h5>`, the heading got much smaller. HTML has six heading levels; the number tells the browser how important the heading is:

```
<h1>: Biggest
<h2>: Second
<h3>: Medium
<h4>: Smaller
<h5>: Even smaller
<h6>: Smallest
```

The `<p>` tag creates paragraphs of text. You can have as many as you want, and each one starts on a new line.

Every tag that wraps text needs both an opening tag (like `<h1>`) and a closing tag (like `</h1>`).

### Now on your own page

Add `<h1>Your Name</h1>` above your paragraph. Put your chosen name inside it.

Learn more:

- [MDN: HTML text fundamentals](https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/HTML_text_fundamentals)

## Add an image

Images live in an `<img>` tag. It's self-closing (no `</img>`) and needs two things: `src` (the URL) and `alt` (a short description).

Start with this:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Cat Cattington</h1>
    <p>Welcome to my website! I love catnaps, cattitude, and catamarans.</p>
    <img src="https://placecats.com/600/400" width="600" />
  </body>
</html>
```

1. Add `alt="A cute cat"` to the image. Change the `src` to a missing file like `missing.jpg`, save and refresh. The browser should show your description in place of the picture.
2. Restore the original address, save and refresh again. The picture should come back.

### How the `<img>` tag works

- `src`: the URL (address) of the image file
- `alt`: text shown if the image can't load, and read by screen readers for accessibility
- `<img>` is **self-closing**: it doesn't wrap around content like `<p>...</p>`

### Now on your own page

Put a picture you own in the same folder as `index.html`. Add `<img src="photo.jpg" alt="My latest project" width="300">` below your paragraph, changing the filename and description to match your picture.

Learn more:

- [MDN: Images in HTML](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Images_in_HTML)

## Add Tailwind

HTML sets what's on the page. CSS sets how it looks, but it's a whole separate language. Normally you'd write rules in their own file, like `h1 { color: blue; }`, then link that file to your HTML so the browser knows which rules go with which tags. That's a lot more moving parts than we can fit here, so we're going to skip CSS for now ([MDN's CSS guide](https://developer.mozilla.org/en-US/docs/Web/CSS) is a great place to learn it properly later). Instead we'll use Tailwind: a one-line script that lets you style elements by dropping ready-made labels like `class="text-blue-500"` straight on the tag, no separate rules needed.

Start with this:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1>Cat Cattington</h1>
    <p>Welcome to my website! I love catnaps, cattitude, and catamarans.</p>
    <img src="https://placecats.com/600/400" alt="A cute cat" />
  </body>
</html>
```

1. Add the Tailwind loader inside the `<head>`: `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>`
2. Tailwind is loaded. Now add `class="text-blue-500"` to the `<h1>` and watch the heading turn blue.

### The `<script>` tag

The [Tailwind Play CDN](https://tailwindcss.com/docs/installation/play-cdn) lets you try Tailwind in your browser while you're developing. Use a compiled stylesheet for a production site. Notice how the heading also shrinks? Tailwind resets the browser's default heading styles. Try `class="text-3xl font-bold text-blue-500"` to give it some weight again.

### What Tailwind replaces

Normally, to style an element you'd create a `style.css` file, link it with `<link>`, and write rules like `h1 { color: blue; }`. Tailwind replaces all of that. Each class is a pre-made rule, and you apply it directly on the element with `class="..."`. No separate file, no `<link>`, no selectors.

### The class you just used

- `text-blue-500` sets the text to one shade of blue.

You'll stack a few more of these in the next step.

### Now on your own page

Inside `<head>`, add `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>`. Then give one of your elements a Tailwind class, like `class="text-blue-500"` on the `<h1>`.

Learn more:

- [Tailwind utility classes cheat sheet](https://tailwindcss.com/docs/styling-with-utility-classes)

## Style with Tailwind

Stack multiple Tailwind labels in one `class="..."`, separated by spaces, to style an element several ways at once. Here's what a styled version looks like.

Start with this:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  </head>
  <body>
    <h1 class="text-blue-500">Cat Cattington</h1>
    <p>Welcome to my website! I love catnaps, cattitude, and catamarans.</p>
    <img src="https://placecats.com/600/400" alt="A cute cat" width="600">
  </body>
</html>
```

1. Start by adding `class="text-center"` to the `<body>` tag. Watch the text jump to the center of the page.
2. Now add `bg-pink-100` to the same `class` on the `<body>`. Keep the existing `text-center`, just append the new class with a space: `class="text-center bg-pink-100"`.
3. That cat is huge. Add a `class="w-64 mx-auto"` to the `<img>` so Tailwind shrinks it and centers it. The `width="600"` attribute sets the default, and your Tailwind label overrides it.

You stacked two Tailwind classes on the `<body>` at once. Each class is a standalone shortcut for a single CSS rule, and Tailwind merges them without conflict: `class="text-center bg-pink-100"` gives you centered text AND a pink background, with no stylesheet in sight.

### The classes you just used

- `text-center` is `text-align: center;`
- `bg-pink-100` gives the page a light pink background.

### A few more to try

A short reference of classes in the same three families (background, text color, text style). The size ramp goes `sm` → `base` → `lg` and keeps going up through `xl`, `2xl`, all the way to `9xl`.

- `text-sm` / `text-base` / `text-lg`: small, default, large text
- `text-left` / `text-center` / `text-right`: text alignment
- `font-bold`: bold text
- `italic`: italic text
- `underline`: underlined text
- `uppercase`: ALL CAPS text
- `text-blue-500` / `text-gray-800`: text color (pick any color + shade)
- `bg-pink-100` / `bg-gray-900`: background color (same idea)

When you want more classes, add them to the same `class=""` with spaces in between. Try a few of these on your own site.

### Now on your own page

This is your site. Add Tailwind classes to at least two different elements. Mix and match anything from the reference: text sizes, alignment, text colors, background colors, font weights. The goal is to make the page look the way you want. Full reference: [tailwindcss.com docs](https://tailwindcss.com/docs/styling-with-utility-classes).

Learn more:

- [Tailwind colors](https://tailwindcss.com/docs/colors)
- [Tailwind font size](https://tailwindcss.com/docs/font-size)
- [Tailwind font weight](https://tailwindcss.com/docs/font-weight)

## Write a README

A README is a short file that tells people what your project is. It's written in Markdown, a plain-text format with a couple of simple symbols for formatting.

```text title="README.md"
# My Portfolio

A personal website I built during the Hack Club tutorial.

- Learned **HTML** and **CSS**
- Added my own photo and bio
```

Markdown is just plain text with a few symbols that the renderer turns into formatting. Here are the ones you need:

- `#` at the start of a line makes a big heading. `##` is smaller, `###` smaller still.
- `**bold**` wraps text in asterisks to make it **bold**.
- `- item` at the start of a line makes a bullet point.
- Blank lines separate paragraphs.

That's the whole syntax you need for a first README. Next, write one for your site.

Save `README.md` next to `index.html`. Include a `#` heading, a sentence about your site and instructions to open it. Close and reopen `index.html`. Check that you can see your name, bio, photo and styles. If the text appears without the colors, check your connection and the script in `<head>`.

Learn more:

- [Markdown Guide: Basic Syntax](https://www.markdownguide.org/basic-syntax/)
- [GitHub: About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
