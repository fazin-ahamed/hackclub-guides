---
title: "Slack app guide"
description: "Build a Slack app that responds to your messages and commands."
topics: [Bots]
difficulty: intermediate
time: "3 hours"
source: https://github.com/hackclub/pixl/blob/main/docs/260-slack.md
license: MIT
ysws: pixl
credits:
  - { name: "Pixl", for: "original guide and MIT copyright holder (2026)", url: "https://github.com/hackclub/pixl" }
last_checked: "2026-12-19"
changed: rewritten
---

Hack Club runs on Slack, so a bot or integration is one of the more useful things you can build here. You'll actually use it.

## 1. Create your Slack app

1. Head to [api.slack.com/apps](https://api.slack.com/apps) and click **Create New App**.
2. Select **From scratch**.
3. Give your app a name and pick a test workspace where you can install apps.

## 2. Configure the app

Open **Socket Mode** and enable it. When prompted, name your app-level token and give it the `connections:write` scope. If you need to create one separately, go to **Basic Information → App-Level Tokens**. Copy the `xapp-` token somewhere private. Socket Mode lets Slack send events to your laptop without a public request URL.

Under **OAuth & Permissions → Bot Token Scopes**, add these permissions.

- `chat:write` lets the bot post replies.
- `channels:history` lets it receive messages from public channels it's joined.
- `commands` lets it handle slash commands.

Under **Event Subscriptions**, enable events. Expand **Subscribe to bot events**, add `message.channels` and save. Then open **Slash Commands → Create New Command**, enter `/pixlping`, give it the short description “Check whether the bot is awake” and save.

Under **Install App**, click **Install to Workspace** and copy the **Bot User OAuth Token** (`xoxb-...`). Keep the app-level token (`xapp-...`) too. If you change scopes or event subscriptions later, reinstall the app to the workspace.

Never commit Slack tokens to GitHub. Store them in a `.env` file and add `.env` to your `.gitignore`.

## 3. Set up the project

Install [Node.js LTS](https://nodejs.org/). These commands create a folder, start an npm project and install Slack’s Bolt library and the tool that reads your local tokens.

```bash
mkdir pixl-slack-bot
cd pixl-slack-bot
npm init -y
npm install @slack/bolt dotenv
```

Create `.env` in this folder:

```dotenv
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_APP_TOKEN=xapp-your-app-token
```

Add `.env` to `.gitignore` before committing your project.

## 4. Start the bot with `@slack/bolt`

Save this code in `index.js`. The message listener uses `say` to reply in the channel. The command listener calls `ack` right away so Slack knows it received the command, then `respond` sends the result to the person who asked.

```javascript
require('dotenv').config();
const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN
});

// Responds when a user says "ping"
app.message(/^ping$/i, async ({ message, say }) => {
  await say(`pong! 🏓 <@${message.user}>`);
});

app.command('/pixlping', async ({ ack, respond }) => {
  await ack();
  await respond({ response_type: 'ephemeral', text: 'pong! 🏓' });
});

(async () => {
  await app.start();
  console.log('⚡️ Slack bot is running!');
})();
```

Run `node index.js` from the project folder and leave it running. Invite the bot to a public test channel. Send `ping` as a message and look for a reply mentioning you. Then type `/pixlping` in the channel's main message box, outside any thread. Only you should see this second reply.

If the command works but the message gets no reply, check the channel membership and `message.channels` subscription. If Slack doesn't recognize the command, check the spelling under **Slash Commands** and reinstall the app after changing its permissions. Stop the process with Ctrl+C and restart it after code changes.

## 5. Deploying 24/7

This example runs locally. To keep it online, deploy the Node.js app to a host that supports persistent processes and set both token values as environment variables in that host's settings. Follow the host's deployment instructions and keep the tokens out of your source code.

Adapted from the original guide by Pixl ([source](https://github.com/hackclub/pixl/blob/main/docs/260-slack.md)), copyright (c) 2026 Pixl. The source [MIT License](/licenses/pixl-MIT.txt) is included here.
