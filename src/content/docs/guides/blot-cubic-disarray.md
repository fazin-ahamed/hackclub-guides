---
title: "Cubic Disarray"
description: "Use sine and cosine to rotate each corner of a square around its center."
type: guide
authors:
  - { name: "Henry Bass", github: "henrybass" }
source: "https://github.com/hackclub/blot/blob/main/guides/cubic_disarray.md"
license: MIT
ysws: blot
topics: ["Software"]
tags: ["blot"]
category: "Blot drawings"
languages: ["JavaScript"]
difficulty: beginner
time: "20 minutes"
finish: false
imported: true
changed: improved
---

**_Georg Nees_** was a pioneer of digital art, responsible for interesting works like Cubic Disarray.

<img alt="cubic disarray" src="https://cdn.hackclub.com/01a2b487-7d5b-7576-a8b8-6de06348b084/0im.webp" width="512"/>

Let's try to recreate this in the [Blot editor](https://blot.hackclub.com/editor). A good first step to reverse engineering any artwork is to break it down into the obvious components. There's a grid of squares, and the squares closer to the bottom seem to be rotated more and more.

Start with a blank editor and add the blocks in order. We'll lay out ten rows of 10 mm squares. Each square is one line that ends back at its first corner.

```js
setDocDimensions(125, 125)
const size = 10
const squareSize = 10
const lines = []

function draw(x, y, width, height, theta) {
  const x0 = x - width / 2
  const y0 = y - height / 2
  const corners = [
    [x0, y0], [x0 + width, y0], [x0 + width, y0 + height],
    [x0, y0 + height], [x0, y0]
  ]
  lines.push(corners.map(([px, py]) => rotatePoints(x, y, px, py, theta)))
}
```

This function takes in an `x`, `y` position, along with a `width` and `height` for the square. Lastly, we'll want a `theta` to rotate the points by. The function works by creating a square path, and rotating it around the center by a given amount. We still need to define how to do this rotation, though.

This can be done using the sine and cosine functions. They decompose a given angle into an x and y component, which we can use to perform the rotation. The function takes in:

- An origin x and y to rotate around
- The x and y to rotate
- The angle to rotate by

Subtracting the center puts it at the origin. Now a quarter turn (π/2 radians) sends `[dx, dy]` to `[-dy, dx]`. Try plugging in cosine 0 and sine 1 below to see why. Adding the center back puts our corner in the grid again.

```js
function rotatePoints(ox, oy, x, y, theta) {
  let dx = x - ox
  let dy = y - oy
  let newX = dx * Math.cos(theta) - dy * Math.sin(theta)
  let newY = dx * Math.sin(theta) + dy * Math.cos(theta)
  return [newX + ox, newY + oy]
}
```

Great, we're almost done! Now it's down to simply drawing the grid. Loop over every x and y in some range, and draw a square there. We rotate them by a random amount, scaled proportional to how low the square is on the screen.

```js
for (let x = 0; x < size; x++) {
  for (let y = 0; y < size; y++) {
    const disorder = 1 - y / (size - 1)
    const theta = bt.randInRange(-0.5, 0.5) * disorder
    draw(17.5 + x * squareSize, 17.5 + y * squareSize, squareSize, squareSize, theta)
  }
}
drawLines(lines)
```

Run it once with `theta` set to zero for a neat grid. Restore the random angle. At the top, `disorder` is zero, so only the rows below it move.

And, you're done! The final result should look something like this in the editor:

<img alt="A grid of squares that are neat at the top and more and more scattered towards the bottom" src="https://cdn.hackclub.com/01a2b487-7e19-7085-8e48-17b9c7375f35/0image.png" width="512"/>
