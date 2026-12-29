---
title: "Hello Bot"
description: "A Discord bot with a simple \"Hello World!\" command."
type: workshop
authors:
  - { name: "hickorysb", github: "hickorysb" }
source: "https://workshops.hackclub.com/hello_bot/"
license: "CC BY-SA 4.0"
topics: [Bots]
languages: ["JavaScript"]
difficulty: beginner
time: "30 minutes"
imported: true
changed: improved
---
If you've ever used Discord it's very likely you've come across a bot. This workshop will help guide you on how to create your own.

# Setting Up

[Set up a Node.js project on your computer](/docs/place-to-code/#nodejs) with the current LTS release. Then add `discord.js`, the package that talks to Discord, by running this in the terminal:

```sh
npm install discord.js@14
```

# Create a new Discord Application

Go to the [Discord Developers Page](https://discord.com/developers/applications/) and sign in. Click "New Application". Give your bot a name, and press "Create". 

In the **Bot** tab, click **Reset Token** and copy the new token. Treat it like a password. If you share it by mistake, reset it again and replace the old one in your project.

Add `.env` to `.gitignore` before your first commit. Put the token in a file named `.env` next to `index.js`:

```sh title=".env"
DISCORD_TOKEN=paste-your-token-here
```

Under **Privileged Gateway Intents**, turn on **Message Content Intent** and save. That lets your bot read commands in regular server messages.

Open **Installation** in the [Discord Developer Portal](https://discord.com/developers/applications) for your app. Enable **Guild Install** and choose **Discord Provided Link** under **Install Link**. Under **Default Install Settings → Guild Install**, select the `bot` scope and give it **View Channels** and **Send Messages**. Save your changes.

Copy the install link and open it in a new tab. Discord has already filled in your app's client ID. Choose **Add to server**, select a test server you manage, and authorize the bot. You should see it in the member list.

Now let's write some JavaScript so the bot can do things.

# Discord.js Basics

The documentation for `discord.js` can be found [here](https://discord.js.org/). First, we need to require `discord.js` so that we can use it in `index.js`. We can do that using this code:

```js
const { Client, Events, GatewayIntentBits } = require('discord.js')
```

Now, `discord.js` needs to be initialized. The bot has to say what it wants to hear about: here that's servers, messages, and what those messages say. We can initialize it using the following code:

```js
const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})
```

After `discord.js` has been initialized we can log in with the bot, using the token from your `.env` file.

```js
bot.login(process.env.DISCORD_TOKEN)
```

Discord.js is event-based, meaning we set up listeners for the events that we want to respond to. The main one we're going to work with is `MessageCreate`, this event will be fired anytime a message is sent in a server your bot is a member of. As long as the bot has privileges to read the channel the message was sent in. To add a listener for the `message` event we can use the following code:

```js
bot.on(Events.MessageCreate, (message) => {
  console.log(message.content)
})
```

`bot.on()` tells Discord.js what to do when an event happens. Here, `Events.MessageCreate` is the event, and `(message) => { ... }` is an arrow function that receives the new message and prints its text to the console. Put the listener above `bot.login(...)` so it’s ready when you connect. Your `index.js` should look like this:

```js
const { Client, Events, GatewayIntentBits } = require('discord.js')
const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})
bot.on(Events.MessageCreate, (message) => {
  console.log(message.content)
})
bot.login(process.env.DISCORD_TOKEN)
```

# The Hello World Command

Our prefix, `h!`, tells the bot which messages are commands. Define it once above `bot.on(...)` so you can change it easily later.

```js
const prefix = 'h!'
```

Now, we will update our listener function to check that the message starts with our prefix. The following is what the updated listener should look like:

```js
bot.on(Events.MessageCreate, (message) => {
  if (!message.content.startsWith(prefix)) return
  console.log(message.content)
})
```

This code will check for the prefix, and if the message doesn't start with it it will exit. If it contains the prefix it will print the entire message to the console. However, to get the actual command we will need to remove the prefix from the message string:

```js
bot.on(Events.MessageCreate, (message) => {
  if (!message.content.startsWith(prefix)) return
  var command = message.content.slice(prefix.length)
  console.log(command)
})
```

This code will now only print the command from the message. Now we should actually have the bot send a message in Discord! For this workshop, the command will be `hello` and the response from the bot will be `world`. We can do that by updating the listener to the following:

```js
bot.on(Events.MessageCreate, (message) => {
  if (!message.content.startsWith(prefix)) return
  var command = message.content.slice(prefix.length)
  if (command == 'hello') {
    message.reply('world')
  }
})
```

Start the bot with `node --env-file=.env index.js`, then test it out by sending a message with `h!hello`. The bot should respond with `world`. 

![Bot command in channel](https://cdn.hackclub.com/01a29d4a-0321-7fb5-9dbb-2ab40818aec7/5createapplication6767.png)

# Final Source Code

If you followed the steps above, your code should look exactly like this:

```js
const { Client, Events, GatewayIntentBits } = require('discord.js')
const bot = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
})
const prefix = 'h!'

bot.on(Events.MessageCreate, (message) => {
  if (!message.content.startsWith(prefix)) return
  var command = message.content.slice(prefix.length)
  if (command == 'hello') {
    message.reply('world')
  }
})

bot.login(process.env.DISCORD_TOKEN)
```

# Keeping It Online

The bot is online for as long as your program runs, and stops when you close it. To keep it online, run it on a server that never sleeps, using a [systemd service](/guides/nest-systemd/).
