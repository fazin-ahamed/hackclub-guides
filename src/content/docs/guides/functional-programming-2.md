---
title: "Functional Programming with JS: Currying"
description: "Understand Currying in Functional Programming with Ramda!"
type: workshop
authors:
  - { name: "bajpai244", github: "bajpai244" }
source: "https://workshops.hackclub.com/functional_programming_2/"
license: "CC BY-SA 4.0"
topics: [Web]
category: "Web apps"
languages: ["JavaScript"]
difficulty: beginner
time: "25 minutes"
imported: true
last_checked: 2026-12-19
---

Welcome to the workshop! You can start right here, even if you’ve never tried functional programming.

In this part, we will learn about Currying in Functional Programming. Functional programming means building programs out of small functions that take values in and return new values, without changing what they were given. Currying is one of the handiest tools for gluing those small functions together.

<img alt="Functional Programming Intro" src="https://cdn.hackclub.com/01a28feb-0032-73c5-9529-981b685bb694/0image.png" width="400px" />

This workshop should take around **_25 minutes_** to complete.

## Prerequisites

The workshop is for anyone familiar with:

- JavaScript
- How to run a Node.js program
- General programming concepts

You don't need to be a Guru in these topics, a basic understanding of them is more than enough!

## Workspace

[Set up a Node.js project](/docs/place-to-code/#nodejs), in your browser or on your own computer. Then add Ramda, by running this in the terminal:

```sh
npm install ramda
```

It's `ramda`, not `rambda`. That one exists too, and it's a different package!

Save the examples in `index.cjs` and run `node index.cjs`. The `.cjs` ending lets us use `require`. Replace the contents each time you see a new `require` line so you don’t declare any names twice.

## Hello Ramda!

Ramda is a JavaScript library full of reusable functions. We’ll use one of them, `curry`, and then write our own curried function to see how it works.

## Currying  =  Yummy-Yummy-Yum-Yum!

So, what is Currying in Functional Programming, Is it related to cooking? Let me answer that for you!

Currying is a core part of writing code via the functional paradigm. It helps us transform a function of form f(a,b,c) to f(a)(b)(c): instead of taking all its arguments at once, it takes them one at a time, returning a new function after each one until it has them all. Sounds confusing right?

Let me explain this with a simple example! This example will give you a practical insight into what currying is for.

Suppose you have a function sum(a,b), it takes two numbers and adds them and then returns the result. This is what it will look like:

```js

function sum(a,b){
  return a+b;
}

console.log('The sum of 5 and 2 is', sum(5, 2))

//  Output:- The sum of 5 and 2 is 7

```
Hmm, So this was simple! Where is the real challenge? Okay! So, what if I tell you to create three functions which would increase the value of a number by 1,2, and 3 respectively. This is what you might come up with as a solution:

```js

function inc_1(a){
  return a+1;
}

function inc_2(a){
  return a+2;
}

function inc_3(a){
  return a+3;
}

console.log('1 increased by 1 is',inc_1(1)) // Output: 1 increased by 1 is 2
console.log('1 increased by 2 is',inc_2(1)) // Output: 1 increased by 2 is 3
console.log('1 increased by 3 is',inc_3(1)) // Output: 1 increased by 3 is 4

```

See the problem? `inc_1`, `inc_2` and `inc_3` are doing the same job as `sum`. All that changes is the number they add.

What if we could give `sum` the first number now and the second one later? Try `console.log(sum(1))`. You get `NaN` because `b` is missing. What we want back is a function that remembers the `1`.

## Here comes the savior!

Here comes Ramda’s `curry`! Replace your earlier code with this version and run it.

```js

const _  = require('ramda') // requiring ramda as _

function sum(a,b){
 return a+b;
}

const curried_sum = _.curry(sum) // currying function sum(a,b)

const inc_1 = curried_sum(1)
const inc_2 = curried_sum(2)
const inc_3 = curried_sum(3)

console.log('1 increased by 1 is',inc_1(1)) // Output: 1 increased by 1 is 2
console.log('1 increased by 2 is',inc_2(1)) // Output: 1 increased by 2 is 3
console.log('1 increased by 3 is',inc_3(1)) // Output: 1 increased by 3 is 4

```
## So, what just happened?

`_.curry(sum)` creates a new function and leaves `sum` alone. When we call `curried_sum(1)`, the result is another function, `inc_1`. It remembers that `a` is `1` and waits for `b`. Try `inc_1(20)`. You should get `21`.

## Currying without Ramda

There is no real magic here. You can write a curried sum yourself, as a function that returns a function:

```js

function sum_by_hand(a){
  return function (b){
    return a+b;
  }
}

const inc_10 = sum_by_hand(10)

console.log(inc_10(1)) // Output: 11

```

The inner function can still see `a` after `sum_by_hand` has finished running. A function that remembers variables from the place where it was created is called a **closure**, and it is what makes currying work. `_.curry` builds this for you and also lets you pass several arguments at once. To know how many arguments to wait for, it reads the function's `length` property. The count stops before the first default or `...rest` parameter, so for those use `_.curryN` and give the number yourself.

## Another way

Keep the Ramda example with the two-number `sum` and add these lines at the bottom. What do you think they’ll print?

```js
const inc_5 = curried_sum(5)
console.log(inc_5(5))          // 10
console.log(curried_sum(5,5)) // 10
console.log(curried_sum(5)(5)) // 10
```

### How is curried_sum(5,5) working?

Ramda lets us supply several arguments at once, too. Here we've given it both numbers, so it has everything it needs to call `sum` and return `10`.

### How is curried_sum(5)(5) even working?

`curried_sum(5)` returns a function. Calling `curried_sum(5)(5)` immediately calls that returned function, giving the same result as `inc_5(5)` without storing it in a variable.

## More than two arguments

Here are some other patterns for you to play with!

```js

const _  = require('ramda')

function sum(a,b,c,d){
 return (a+b+c+d)
}

const curried_sum = _.curry(sum)

// different patterns

console.log(curried_sum(1)(2)(3)(4)) // 10
console.log(curried_sum(1,2)(3,4))   // 10
console.log(curried_sum(1,2,3)(4))   // 10
console.log(curried_sum(1)(2,3,4))   // 10

// you can try some other patterns too

```

## Why should we use currying?

Write the addition once, then use it to make as many functions as you like. When you want to change how the addition works, you know right where to look.

## Try it yourself

Write `greet(greeting, name)` so that it returns a string such as `"Hello, Ada"`, curry it, and use it to make two new functions, `sayHello` and `sayHowdy`. Notice that the argument you want to fix (the greeting) has to come first. Check that `sayHowdy("Ada")` returns `"Howdy, Ada"`. Then carry on to [working with arrays](/guides/functional-programming-3/), where currying makes array functions reusable.

## Thanks!

This was my small introduction to Currying for you!

Thanks, for taking out the time to go through this workshop of mine, It makes me really happy when I can teach people something new and interesting. Thanks once again!

If you have any doubts or queries regarding this workshop then reach out to me on Hack Club's Slack, My username is Harsh Bajpai!
