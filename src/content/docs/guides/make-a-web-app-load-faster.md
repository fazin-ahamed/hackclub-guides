---
title: Make a Web App Load Faster
description: Measure the files a page loads, then trim the ones that slow it down.
type: guide
author: Hack Club
credits:
  - { name: "Hack Club", for: "Adapted from Shrink's writing and size-reduction guides under MIT", url: "https://github.com/hackclub/shrink/blob/main/app/%28guides%29/app/guides/content/shrinking.md" }
source: "https://github.com/hackclub/shrink/blob/main/app/%28guides%29/app/guides/content/shrinking.md"
license: MIT
ysws: shrink
topics: [Web]
languages: [HTML, CSS, JavaScript]
tags: [performance, bundle size, optimization]
difficulty: intermediate
time: "30 minutes"
finish: false
changed: improved
---

A smaller page often loads sooner, especially on a slow connection. There is no single byte limit that makes every site fast. First find what is actually taking time, then trim the parts that do not help the people using your page.

## Try it with two files

In a new folder, save this as `index.html`.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>Club notices</title>
  <script defer src="archive.js"></script>
  <h1>Club notices</h1>
  <details>
    <summary>Next meeting</summary>
    Bring a project to show on Friday.
  </details>
</html>
```

The page used to list past meetings. To stand in for that old data, run these commands in the folder with Python 3 installed. On Windows use `py` in place of `python3`.

```bash
python3 -c "from pathlib import Path; Path('archive.js').write_bytes(b'// old meeting notes'.ljust(100 * 1024))"
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000`. Click **Next meeting** to check that it opens. The browser handles that interaction itself thanks to `<details>`. Does the page need the old script at all?

## 1. Measure a production build

Development servers often send extra debugging code. Check the production build when you want to understand what visitors will download. Look in your project's README for the build command; it is often `npm run build`. The generated files may be in a folder named `dist`, `build` or `.next`.

Open the page in your browser's developer tools and select **Network**. Tick **Disable cache** while the tools are open. Reload the page, then sort by **Size** or **Transferred** to see which files are largest. Check JavaScript, images, fonts and video separately.

For our example, filter the requests by `archive.js`. You should see one request with a 100 KiB body (102,400 bytes). The transferred size can be a bit larger because it includes HTTP headers. Note the time for that request too.

## 2. Remove unused work first

Delete the `<script>` line, save the HTML and reload with the same settings. The filtered list should be empty. We've gone from one script request to zero and saved 100 KiB on each uncached visit. Click **Next meeting** again. Can you still see Friday's reminder? Press Ctrl+C in the terminal to stop the server.

Look for code, images and libraries the page never uses. Removing an unused feature or dependency usually saves more than shortening a variable name by hand.

- Remove unused packages and imports.
- Resize images to the largest size they are actually shown at, then export them in a suitable compressed format.
- Avoid loading several large font families when a system font or one web font will do.
- Load below-the-fold images only when they are close to being shown.
- Prefer built-in browser features when they already solve the problem, such as a range input for a slider.

## 3. Let your build tool minify code

Minifiers can remove comments and extra whitespace from the generated files. Most web build tools do this for a production build. Keep your source code readable, with descriptive names and comments; the browser downloads the generated files, not your working notes.

Do not remove the document type, useful labels or semantic HTML just to save a few bytes. Those choices can change browser behavior or make the page harder to use. Check the output size after building instead of guessing.

## 4. Check the page again

Make one change at a time, rebuild and measure again. Then try the page on a phone-sized screen and use its main features. An optimization is only helpful if the page still works and remains clear to use.

This guide adapts ideas from [Shrink's size-reduction guide](https://github.com/hackclub/shrink/blob/main/app/%28guides%29/app/guides/content/shrinking.md) and [starter-project guide](https://github.com/hackclub/shrink/blob/main/app/%28guides%29/app/guides/content/writing.md). It removes the program's 3 KB cap and submission rules. The source repo's [MIT license](https://github.com/hackclub/shrink/blob/main/LICENSE) is also included [here](/licenses/shrink-MIT.txt).
