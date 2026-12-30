---
title: "Rust Improvement Engine (JavaScript browser extension)"
description: "Build a Chrome extension that changes Rust to Blazing Fast in the text of a test page."
topics: [Web]
languages: ["JavaScript"]
tags: ["JavaScript", "Chrome extension", "browser extension"]
ysws: widget
difficulty: beginner
time: "1 hour"
source: https://github.com/hackclub/widget/blob/main/docs/guides/rust-improvement-engine.md
license: none
---
Build a content script that turns “Rust” into “Blazing Fast” on a test page.

## 1. Make the folder

- Create a new folder named `rust-improvement-engine`.
- Inside it, create three files: `manifest.json`, `content.js`, and `README.md`.
- Keep all three files in the top level of the folder so Chrome can find them.

## 2. Add manifest.json

`manifest.json` tells Chrome the extension name, version, permissions, and which script should run on web pages. Use Manifest V3. Start with just the Rust test page so the extension won't change other sites you visit.

```json
{
  "manifest_version": 3,
  "name": "Rust Improvement Engine",
  "version": "1.0.0",
  "description": "Changes every instance of Rust into Blazing Fast.",
  "content_scripts": [
    {
      "matches": ["https://widget.hackclub.com/rust-test/*"],
      "js": ["content.js"]
    }
  ]
}
```

## 3. Write content.js

`content.js` runs inside each matching page. Use a TreeWalker to visit text nodes. Some contain code, styles or text the reader is editing, so we'll skip those.

```js
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

let textNode = walker.nextNode();

while (textNode) {
  const parent = textNode.parentElement;
  if (!parent.isContentEditable && !parent.closest("script, style, textarea")) {
    textNode.nodeValue = textNode.nodeValue.replaceAll("Rust", "Blazing Fast");
  }
  textNode = walker.nextNode();
}
```

## 4. Write README.md

Write a short title and description, plus a few lines on how to load it in Chrome and test it on the [Rust test page](https://widget.hackclub.com/rust-test/).

## 5. Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on Developer mode in the top right.
3. Click **Load unpacked** and choose the `rust-improvement-engine` folder.

## 6. Test it

1. Open https://widget.hackclub.com/rust-test/ and refresh after loading the extension.
2. Confirm Rust becomes Blazing Fast while other page text still works.
3. After editing `content.js`, click the reload button on the extension in `chrome://extensions` before testing again.
