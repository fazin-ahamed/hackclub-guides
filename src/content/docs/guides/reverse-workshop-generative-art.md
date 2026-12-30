---
title: "Reverse Workshop: Generative Art"
description: "Use a toolbox of examples to compose moving art."
type: workshop
authors:
  - { name: "leomcelroy", github: "leomcelroy" }
source: "https://workshops.hackclub.com/reverse_workshop_generative_art/"
license: "CC BY-SA 4.0"
topics: [Web]
languages: ["HTML", "JavaScript"]
difficulty: beginner
time: "45 minutes"
imported: true
changed: rewritten
---

Let's create something like this:

![Workshop's target project](https://cdn.hackclub.com/01a28ff0-4661-71e4-ba15-c0711f3c5c93/0gif1.gif)

In a reverse workshop, we start with the finished drawing. Can you figure out which shapes it uses, what moves, and what repeats?

I recommend working in the [live editor](https://hackclub.github.io/live-editor/) but the whole project is just an HTML file so you can use the environment you are most comfortable with. To run this meeting show your club the example target project. After that have people open up this page. Most of the workshop will be spent in the editor and on the examples page finding useful code snippets (both linked below). It's okay if people don't make the example target project exactly. It's a source of inspiration not a prescription.

This workshop is all about taking simple ideas and examples and composing them together into more interesting programs.

A few tips:

- Tell people they can only have **one** `draw` function so you'll have to take bits and pieces of each example and put them together.
- As a club leader start out the meeting by demonstrating how to put two code snippets together.
- Encourage people to read each line of the code snippets they are trying to combine. Often they can get themselves "unstuck" just by paying closer attention to details.

## Template

[A starter template can be found here.](https://hackclub.github.io/live-editor/) 

Click on "Examples" > "Canvas Starter"

<img width="1204" alt="Examples window" src="https://cdn.hackclub.com/01a294f2-933c-7616-b89e-15e8bcf491ab/141502840-742144d2-8b45-4254-8e87-d4bad254a74e.png">

## Examples

[Helpful examples can be found here.](https://hackclub.github.io/js-canvas-examples/) 

Copy code snippets from these examples to compose your drawing. 

<img width="1185" alt="Examples page" src="https://cdn.hackclub.com/01a294f2-93b8-70e9-b634-e1af3fb40c8a/141502874-ae243edd-2c53-46bf-a31c-d437d1a343ae.png">

## Try combining two ideas

Let’s try a small experiment with the background and circle examples. Save this as `index.html` and open it in a browser. If you already have the Canvas Starter open, replace its contents with the same code so there’s only one animation loop.

```html
<!doctype html>
<canvas width="500" height="300"></canvas>
<script>
  const canvas = document.querySelector("canvas")
  const ctx = canvas.getContext("2d")
  const w = canvas.width
  const h = canvas.height

  function draw(time) {
    ctx.fillStyle = "midnightblue"
    ctx.fillRect(0, 0, w, h)
    const x = w / 2 + 150 * Math.sin(time / 800)
    ctx.beginPath()
    ctx.arc(x, h / 2, 20, 0, Math.PI * 2)
    ctx.fillStyle = "gold"
    ctx.fill()
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
</script>
```

The browser passes a timestamp in milliseconds to `draw`. The sine varies between −1 and 1, so the circle swings up to 150 pixels either side of the middle. The rectangle covers the previous frame.

Now comment out `ctx.fillRect(0, 0, w, h)` and reload. Where did that stripe come from? Put the line back, but replace `"midnightblue"` with `"rgba(25, 25, 112, 0.1)"`. How long does the trail last?

Choose another idea from the examples, like a second moving circle or a color change. Copy just the lines that change the drawing into your existing `draw` before `requestAnimationFrame`. Show a friend the result and ask them to guess which two examples you combined.

## Reverse Steps

Use the clips below as a puzzle. Compare each stage with the one before it. Name one thing that disappeared, then try removing that part of your own drawing. At the end, rebuild one effect from memory.

[Watch stage 1 (MOV)](https://user-images.githubusercontent.com/27078897/141503170-06212409-a648-4576-8ebf-61810830bef4.mov)

[Watch stage 2 (MOV)](https://user-images.githubusercontent.com/27078897/141503205-86c35c00-6d90-4da5-aefe-ff2fcfa8c9c0.mov)

[Watch stage 3 (MOV)](https://user-images.githubusercontent.com/27078897/141503239-26abb376-1221-4fb2-9bf6-3e7a65d0ecb1.mov)

[Watch stage 4 (MOV)](https://user-images.githubusercontent.com/27078897/141503268-23232efb-3cb6-452a-b8da-edab8b0c7af2.mov)

[Watch stage 5 (MOV)](https://user-images.githubusercontent.com/27078897/141503316-33d9ee88-cec8-4d8f-ada8-925eb62d13ed.mov)

[Watch stage 6 (MOV)](https://user-images.githubusercontent.com/27078897/141503346-c58cb0a9-19e8-452e-aa86-dc28f37f8b3c.mov)

[Watch stage 7 (MOV)](https://user-images.githubusercontent.com/27078897/141503359-a56bd2da-e731-429a-a267-7703412f62ef.mov)
