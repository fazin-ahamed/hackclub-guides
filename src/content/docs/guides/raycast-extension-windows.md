---
title: "Build a Raycast extension (Windows)"
description: "Build a weather extension for Raycast on Windows and learn how extensions work."
type: guide
authors:
  - { name: "Sam Liu", github: "samdev-7" }
source: "https://github.com/hackclub/cmd-k/blob/main/src/routes/guide/windows/+page.svx"
topics: ["Software"]
category: "Programs to build"
languages: ["TypeScript", "React"]
ysws: cmd-k
difficulty: beginner
time: "1 hour"
finish: false
imported: true
changed: improved
---

Extensions allow you to add extra features to Raycast. Let's build your first Raycast extension to check the weather!

## Setup

Before you can start building extensions, you need to have the following installed:
- An up-to-date version of Raycast for Windows
- [Node.js](https://nodejs.org) 22.14 or higher. Use the Windows installer for the current LTS release.
- [npm](https://npmjs.com) 7 or higher (should come installed with Node.js)
- A code editor such as [VS Code](https://code.visualstudio.com/), and a free [GitHub](https://github.com) account
- [Git](https://git-scm.com/downloads/win), to copy your project to your computer

## Sign in

You need to be signed in to use Raycast's developer features. Open Raycast, then open its settings with `Ctrl + ,`. Go to the **Account** tab and sign in (make a free account if you don't have one).

## Extension setup

First off, create your own repository from my starter template. Open the page, click **Use this template > Create a new repository**, give it a name and click **Create repository**:

[https://github.com/samdev-7/raycast-hello-world](https://github.com/samdev-7/raycast-hello-world)

![fork from template](https://cdn.hackclub.com/01a2b4aa-e972-77a5-b461-8eb63519abd8/fork.png)

Then copy it to your computer. Open a terminal in the folder where you keep your projects and run this, putting in your GitHub username and the name you chose:

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

In VS Code, choose **File > Open Folder** and pick the folder that appeared. **Terminal > New Terminal** gives you a terminal inside it.

Now edit the `package.json` file to your liking. I'm making a weather extension, so I'll update mine accordingly.

You'll want to edit the `name`, `title`, `description`, `author` (use your Raycast username) and `commands`, and add `platforms` so Raycast knows your extension runs on Windows. Leave everything else in the file as it is. Here's what the top of mine ended up like:
```jsonc
{
  "$schema": "https://www.raycast.com/schemas/extension.json",
  "name": "weather",
  "title": "Weather",
  "description": "Get information about the weather",
  "icon": "extension-icon.png",
  "author": "samliu",
  "platforms": ["Windows"],
  "license": "MIT",
  "commands": [
    {
      "name": "weather",
      "title": "weather",
      "description": "Get the current weather conditions in Berlin",
      "mode": "view"
    }
  ],
```

Each command needs a file in `src/` with the same name as the command. We renamed ours to `weather`, so rename `src/hello.tsx` to `src/weather.tsx`. The template also has a `weather.tsx` outside `src/`, an old example that you can delete.

Here's what's currently in our file:

```tsx
import { Detail } from "@raycast/api";

export default function Command() {
  return <Detail markdown="# Hello World" />;
}
```

If you've used React before, this might look familiar, because it is React. Essentially, Raycast extensions use pre-made React components. You can still make a Raycast extension if you've never used React, though!

We still need to run a few terminal commands before we can run our extension.

First, in the terminal install the required packages
```bash
npm install
```
And actually run it
```bash
npm run dev
```
Your extension will automatically reload and update as you change your code! Leave this running while you work.

You can actually stop this script with `Ctrl + C`, and the extension will still be available on Raycast.

Go back to Raycast, search for your weather command and press Enter. You should see “Hello World”!

![your command in Raycast](https://cdn.hackclub.com/01a2b4aa-f2af-7508-9119-d312cf9a715e/command.png)
![your command running](https://cdn.hackclub.com/01a2b4aa-fc03-77ad-8f5b-3bd39de12b7d/hello-world.png)
The green drive icon means that `npm run dev` is active.

## Write the code

Here's some basic code to fetch the weather in Berlin. Replace everything in `src/weather.tsx` with it and save.

```tsx
import { Detail } from "@raycast/api"; 
import { useEffect, useState } from "react";

type WeatherData = {
  temperature: string;
  wind: string;
  description: string;
};

type WttrResponse = {
  current_condition: {
    temp_C: string;
    windspeedKmph: string;
    weatherDesc: { value: string }[];
  }[];
};

export default function Command() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("https://wttr.in/berlin?format=j1")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        const now = (data as WttrResponse).current_condition[0];
        setWeather({
          temperature: `${now.temp_C} °C`,
          wind: `${now.windspeedKmph} km/h`,
          description: now.weatherDesc[0].value,
        });
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return <Detail markdown={`# Error\n${error}`} />;
  }

  if (!weather) {
    return <Detail markdown="Loading weather..." />;
  }

  return (
    <Detail
      markdown={`# Berlin Weather\n\n**${weather.description}**\n\n- Temperature: ${weather.temperature}\n- Wind: ${weather.wind}`}
    />
  );
}
```

We're using TypeScript, so we first define the data we want to show (`WeatherData`) and the part of the reply from [wttr.in](https://wttr.in), a free weather service, that we use (`WttrResponse`).

`useState` allows us to save values that allow other elements to respond to its changes. Notice how we put `${weather.description}` or `if (!weather)` but never explicitly write code to update it after we get the weather data? React handles that for us because `weather` is a state.

`useEffect` is used to run code as a result of another action. In our case, we want our code to run when our command is loaded. Notice at the end, we put `}, []);`. The empty array tells React to run it on load.

The rest is pretty standard JavaScript, we're just using `fetch` to get data from an API.

Finally, we use Raycast's `<Detail>` component to show the weather. Open your command again. After “Loading weather...” you should see Berlin's temperature and wind speed. Try changing both `berlin` in the URL and `Berlin` in the heading to your city.

![the weather extension showing up in Raycast](https://cdn.hackclub.com/01a2b4ab-039e-7add-a5b6-df86b069dc6f/weather.png)

## Check out the Raycast examples and documentation

Raycast has a few awesome examples of how to implement things, you should check them out here: [https://developers.raycast.com/examples/hacker-news](https://developers.raycast.com/examples/hacker-news)

Some examples are written for macOS. The UI elements work on both, but code that relies on Mac-only features, such as AppleScript, won't run on Windows.

Try adding another field from the response, or explore Raycast’s other built-in UI components.

## (Optional) Publish your extension to the store!

First, if you want your extension to support macOS, grab a macOS friend/laptop and test it on there.

If it works there too, change `platforms` in your `package.json` to
```jsonc
"platforms": [
  "macOS",
  "Windows"
],
```

If you don't publish it, other people can still install your extension manually by downloading your repository and running `npm install` and `npm run dev`.

To publish, run `npm run build` to make sure there are no errors. Raycast makes it super easy to publish, run the following command and follow the instructions:
```bash
npm run publish
```

It asks you to sign in with GitHub and opens a pull request on the [raycast/extensions](https://github.com/raycast/extensions) repository. Your extension appears in the Store once someone at Raycast has reviewed and merged it.
