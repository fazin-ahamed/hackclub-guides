---
title: "Functional Programming with JS: Arrays"
description: "Learn how to deal with arrays in Functional Programming with Ramda!"
type: workshop
authors:
  - { name: "bajpai244", github: "bajpai244" }
source: "https://workshops.hackclub.com/functional_programming_3/"
license: "CC BY-SA 4.0"
topics: [Web]
category: "Web apps"
languages: ["JavaScript"]
difficulty: beginner
time: "30 minutes"
imported: true
---

Welcome to the workshop! We’ll work with arrays and build a reusable function that adds up the squares of odd numbers. If `f(a)(b)` looks odd to you, check out [currying](/guides/functional-programming-2/) first.

<img alt="Functional Programming Intro" src="https://cdn.hackclub.com/01a28feb-0032-73c5-9529-981b685bb694/0image.png" width="400px" />

This workshop should take around **_30 minutes_** to complete.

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

## Doesn't JavaScript already do this?

Partly, yes. Arrays have built-in `map`, `filter`, `forEach` and `reduce` methods, and for a one-off job they are all you need. Ramda's versions differ in two ways that matter for functional programming:

- They are **curried**, and they take the array **last**. You can give them the function now and the data later, which leaves you holding a new, reusable function.
- `_.map` and `_.filter` pass your function only the item. The built-in methods also pass the index and the whole array, which can surprise you: `['1','2','3'].map(parseInt)` gives `[1, NaN, NaN]` because `parseInt` treats the index as a number base, while `_.map(parseInt, ['1','2','3'])` gives `[1, 2, 3]`.

Each section below shows Ramda, and the last one shows what you gain by combining them.

## Arrays

Okay, so Arrays are one of the most used data structures in programming. Now, let’s first start by thinking about what are the operations that are associated with Arrays.

To be honest, there are too many! right? So let’s list some basic operations that we do with Arrays:

- We loop through them.
- We reduce an Array to a single value.
- We filter out some values from Arrays.
- We remove duplicate entries from the Array.
- We do certain transformation on every item of an Array.

There are many others. But, for the sake of simplicity, I am showing you some which are regularly used.

My goal here is to teach you the basic approach towards Array in functional programming, so that you can figure out the rest on your own, So, let’s get started.

## map

Okay, sometimes we need to do some calculations on each item of an Array and need the Array with updated items after transformation, for example, An Array containing square of every number in an Array.

We generally use loops for doing it. But in functional programming we avoid writing loops ourselves: we say what should happen to each item and let a function do the looping.

We have a function `map` in Ramda, its first parameter is a **function that receives each item of the array which is passed as the second parameter to the map function.**

Map returns a new Array ( because in functional programming data is immutable ), the value of each item in the returned Array is **the value returned by the function in the map parameter for the corresponding index item in the original Array (passed as second Argument to map).** The built-in way to write it is `array.map(func)`.

I know it sounds confusing! Let's take a practical example to understand it better.

Let’s create a program to create a new array containing the square values of a given Array.

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5]

const ret_sqr = (num) => num*num // return square of a given number

const square_list_generator = _.map(ret_sqr) // _.map takes the ret_sqr function as first parameter, here the concept of Currying is being used, try the currying workshop for more

const squares = square_list_generator(numbers)

// square_list_generator will loop through numbers array and provide each item to ret_sqr function
// the value returned from ret_sqr will be the value of the new Array returned by map for the given index
// so when map passes 1 to ret_sqr, the value of the new array at index 0 will be 1*1 i.e 1
// similarly when 2 is passed, the value of the new array at index 1 will be 2*2 i.e 4

console.log("The square array is",squares)
// Output :- The square array is [ 1, 4, 9, 16, 25 ]

```

`_.map(ret_sqr)` gives us a function that’s waiting for an array. We called it `square_list_generator`. Try it again with `[6,7]` and you’ll get `[36,49]`. The input array stays the same.

<img src="https://cdn.hackclub.com/01a28feb-24ef-7f62-bd8b-9c399448f5af/0group_11_1__1.png" alt="Each number is squared and the results form a new array" />

## filter

Use `filter` to keep just the items that pass a test. Here’s the shape of the call.

`_.filter(func, arr)` returns a new array.

Here the function **func** receives each item from the Array **arr**. Items for which it returns false are not part of the new filtered Array, **and items for which it returns true are.** The original Array is not changed.

Let’s take an example to demonstrate it:

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5,6,7,8,9]

const isOdd = (num) => (num%2) != 0 // returns true if an element is odd

const oddArr = _.filter(isOdd,numbers)

// we can also pass one argument at a time via Currying!
//I have already demonstrated that in the map example

console.log("The odd array is", oddArr)

// output : The odd array is [ 1, 3, 5, 7, 9 ]

```

## forEach

forEach simply iterates over a given Array and calls a function on each item. Use it when you want something to happen, such as printing or saving, and don't need a new Array back. That kind of effect on the outside world is called a side effect, and functional programmers try to keep it at the edges of a program.

This is forEach’s format:

`_.forEach(func, arr)` calls `func` once for each item of `arr`.

A good example ( of using it ) would be if you want to print every item of an Array. Here is how you can do that with forEach:

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5,6,7,8,9]

const printe = (num) => console.log(num) // prints an item

_.forEach(printe,numbers) // we can use one argument at a time via Currying (:

```
Ramda’s `_.forEach` returns the original array. JavaScript’s built-in `array.forEach` returns `undefined`.

## reduce

reduce transforms an Array to a single value. In reduce we pass three things to it:

1. A function
2. An accumulator
3. The Array

This is how its format looks like:

`_.reduce(func, acc, arr)` takes the function, the starting value and the array.

### What is this accumulator?

The accumulator is a value **that is passed to the function along with the Array item.** The value that the function returns is the new value for the accumulator and will be passed back again to the function in the next iteration.

This cycle keeps on going until every item has been visited.
The last value returned by the function is the total accumulated value during the whole iteration **and is the value that our reduce function will return.**

The first argument of the function is the accumulator and the second argument is the Array item.

`func(acc, item)` returns the next value of `acc`.

Let me just jump to some code to illustrate the art of reducing!

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5,6,7,8,9]

const add = (acc,item) => acc + item // adds accumulator and array item

const sum  = _.reduce(add,0,numbers) // add is the function, 0 is the starting accumulator, and numbers is the array

console.log("Sum of the Array items is",sum) // Sum of the Array items is 45

```

The above program prints the sum of all the items in the **numbers** Array.

The accumulator is 0 during the 1st iteration. **add** adds the accumulator and the Array item, and the value which it returns becomes the new value for the accumulator:

| Call | acc | item | returns |
| ---- | --- | ---- | ------- |
| 1    | 0   | 1    | 1       |
| 2    | 1   | 2    | 3       |
| 3    | 3   | 3    | 6       |
| 4    | 6   | 4    | 10      |

This carries on until the last item, when the value it returns comes out to be the sum of all items in the Array **numbers.**

## Removing duplicates

Our list at the top also had removing duplicates. Ramda calls that `uniq`:

```js

const _ = require('ramda')

console.log(_.uniq([1,2,2,3,1])) // [ 1, 2, 3 ]

```

It keeps the first copy of each value. For numbers like these, the plain JavaScript equivalent is `[...new Set(array)]`.

## Where is the index?

Sometimes, we need to have the index of the Array item with which we are dealing with. Don’t worry we have **addIndex** for it in Ramda.

addIndex will take any of your iteration functions like map,forEach,reduce, etc, and will convert it into a new indexed Array iteration function.

Okay, so let’s take an example to demonstrate this idea.

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5,6,7,8,9]

const print = (num,index) => console.log("Number is",num," Its index is", index) // prints the item and its index

const forEachIndexed = _.addIndex(_.forEach)

forEachIndexed( print,numbers) // we can use one argument at a time via Currying (:

```

In the above case, we converted forEach to forEachIndexed via _.addIndex function.
The **print** function uses the first two arguments, the item and its index (counting from zero). Ramda also supplies the array as the third argument.

## Putting them together

Because each of these three Ramda functions returns a new function when you leave the Array out, you can chain them with `_.pipe`, which feeds the result of one into the next, from top to bottom:

```js

const _ = require('ramda')

const numbers = [1,2,3,4,5,6,7,8,9]

const isOdd = (num) => (num%2) != 0
const ret_sqr = (num) => num*num
const add = (acc,item) => acc + item

const sum_of_odd_squares = _.pipe(
  _.filter(isOdd),    // [1,3,5,7,9]
  _.map(ret_sqr),     // [1,9,25,49,81]
  _.reduce(add, 0)    // 165
)

console.log(sum_of_odd_squares(numbers)) // 165

```

No step mentions `numbers`, and no step changes it, so `sum_of_odd_squares` works on any Array of numbers. As an exercise, write `sum_of_even_cubes` by changing as little as you can. With the same numbers you should get `800`. Try an empty array too. The starting accumulator makes the result `0`.

## Conclusion!

Here, we discussed how to use Arrays with Ramda. The benefit of using Arrays with Ramda is that you can easily curry these Array functions and can create some beautiful Reusable functions which in turn will make your codebase modular!

## Explore!

Ramda has a universe of functions to deal with Arrays, go to [its docs](https://ramdajs.com/docs/) and look for the functions labelled List. Try learning some more functions from there because learning must never stop!

## Thanks!

This was my small introduction to Arrays with Ramda for you!

Thanks, for taking out the time to go through this workshop of mine, It makes me really happy when I can teach people something new and interesting. Thanks once again!

If you have any doubts or queries regarding this workshop then reach out to me on Hack Club's Slack, My username is Harsh Bajpai!
