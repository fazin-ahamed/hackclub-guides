---
title: "Set up a place to code"
description: "Pick the language your guide uses and get from nothing to a running file, in the browser or on your own computer."
---

So a guide asks you to run some code or create a file, but you have never done that before? No problem, this page will teach you how to set up your own coding environment. Just pick what your guide makes and follow along till your first file runs, and then continue the guide.

| The guide makes | Go to |
| --- | --- |
| A web page or a browser game | [A web page](#a-web-page) |
| A server, a bot or a command-line tool in JavaScript | [Node.js](#nodejs) |
| Anything in Python, turtle drawings included | [Python](#python) |
| A C# program | [C#](#c) |
| A Java program | [Java](#java) |
| A Rust program | [Rust](#rust) |

## Open a Space

You don't want to install anything, and just want to code? Then I would advise you to use [Hack Club Spaces](https://spaces.hackclub.com). It gives you VS Code right in your browser, it's free, and it even works on a Chromebook.

1. Go to [spaces.hackclub.com](https://spaces.hackclub.com) and click **Continue with HCA** to sign in with your Hack Club account.
2. Click **New space**, choose **VS Code**, give it a name and click **Create VS Code space**.
3. Open it from your dashboard. You will see your files on the left. If you need a terminal, go to **☰ > Terminal > New Terminal**.

Spaces might ask you to verify your identity first. You can just use one of the other ways on this page while you wait.

You can only run one Space at a time, and it stops after 30 minutes if you're not using it. Don't worry, your files are kept and autosave, so just start it again from the dashboard.

## A web page

You want to make a website or a browser game? Great, all you need is three files: `index.html` for what's on the page, `style.css` for how it looks and `script.js` for what it does.

### In your browser

1. [Open a Space](#open-a-space).
2. Make the three files `index.html`, `style.css` and `script.js`, and paste [the starter](#the-starter) into `index.html`.
3. Run `python3 -m http.server 3000` in the terminal.
4. Open the **Ports** tab next to the terminal and click **Open in Browser** on port 3000. Your page opens in a new tab.
5. Changed something? Save it and reload that tab.

You want to use a picture or a sound? Sure, just go ahead and drag it from your computer onto the list of files.

You don't have a Space yet? Then please check out this [blank web page on StackBlitz](https://stackblitz.com/fork/web-platform) (an alternative to Spaces). It works without signing in and you can run it easily in your browser. Go ahead and delete `page2.html`, rename `styles.css` to `style.css`, delete the code in `style.css` and `script.js`, and paste the starter into `index.html`. If you want to keep your project, create an account and sign in there.

### On your own computer

1. Install [VS Code](https://code.visualstudio.com), make a new folder and open it with **File > Open Folder**.
2. Make the three files `index.html`, `style.css` and `script.js`, and paste the starter code into `index.html`.
3. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension and click **Go Live** in the bottom right corner. Your page opens in the browser and reloads every time you save.

### The starter

```html title="index.html"
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My project</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <script src="script.js"></script>
  </body>
</html>
```

Please keep the `<script>` line as the last thing in the `<body>`, so your page is already there when your code starts.

Your page doesn't change? Save your file and reload. Your code doesn't run? Press <kbd>F12</kbd> (<kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd> on a Mac) and open **Console**. It shows you the mistake in red, with the line number.

### Put your page online

You're done and want to show it to your friends and other Hack Clubbers? Great! If you made it in the browser, download it first. In a Space, right-click your files and choose **Download**. On StackBlitz, click the cloud with an arrow above the list of files, and unzip what you get.

Then drop the folder on [Netlify Drop](https://app.netlify.com/drop), and you get a link you can share. If your code is on GitHub, you can also use [GitHub Pages](https://docs.github.com/en/pages/quickstart).

## Node.js

Node.js runs JavaScript outside the browser. You need it if you want to make a server, a bot or a command-line tool.

### In your browser

1. [Open a Space](#open-a-space). Node.js is already installed there.
2. Run `npm init -y` in the terminal. It makes `package.json`, which is the list of packages your project uses.
3. Make the `index.js` file, write your code in it and run it with `node index.js`.

You need a package? Run `npm install` followed by its name. If your code starts a server, open the **Ports** tab and click **Open in Browser** to see its page.

You're making a React project with [Vite](https://vite.dev)? That one works a bit differently, because a Space blocks the page from `npm run dev`. Run `npm run build -- --watch --base ./` in one terminal and `python3 -m http.server 3000 -d dist` in a second one. Then open port 3000, and reload it after each change.

You don't have a Space yet? Then please check out this [blank Node.js project on StackBlitz](https://stackblitz.com/fork/node), it works without signing in and has a terminal at the bottom.

### On your own computer

1. Install the LTS version from [nodejs.org](https://nodejs.org).
2. Make a folder, open it in [VS Code](https://code.visualstudio.com) and choose **Terminal > New Terminal**.
3. Run `npm init -y`. It makes `package.json`, which is the list of packages your project uses.
4. Make `index.js`, write your code in it and run it with `node index.js`.

Some programs keep running, like a server. You can stop them with <kbd>Ctrl</kbd>+<kbd>C</kbd>, and you have to start them again after every change.

### Keep keys secret

Your project uses a password or an API key? Please never put it in your code, these are private keys and should never be leaked. Create a file called `.env` and put each one on its own line:

```sh title=".env"
API_KEY=paste-your-key-here
```

Then run your program with `node --env-file=.env index.js` and get the key with `process.env.API_KEY`. If your project is on GitHub, add `.env` to a file called `.gitignore` before your first commit, otherwise other people might see your keys.

## Python

### In your browser

[Open a Space](#open-a-space), Python is already installed there. Create `main.py`, write your code in it and run it with `python3 main.py` in the terminal.

You want to make turtle drawings (or other drawings)? Those don't work in a Space, because there's no screen where the window could open. Please use your own computer for them.

### On your own computer

1. Install Python from [python.org](https://www.python.org/downloads/). On Windows, use the Python install manager, then open a new terminal and run `py --version` to install or check Python.
2. Install [VS Code](https://code.visualstudio.com), make a new folder and open it with **File > Open Folder**.
3. Install the [Python extension](https://marketplace.visualstudio.com/items?itemName=ms-python.python) for VS Code.
4. Create `main.py` and write your code in it.
5. Save it and click the play button in the top right corner to run it.

[Turtle](https://docs.python.org/3/library/turtle.html) drawings work here too, they open in their own window.

Your guide has more than one file? Save them all in the same folder, so they can find each other. And please never call your own file `turtle.py` or `random.py`, because Python would load yours instead of the real one.

You're on Linux? There you might have to install turtle yourself. On Ubuntu and Debian, `sudo apt install python3-tk` gets you there.

### Add a package

Your guide requires you to use a package? Then open a terminal in your project's folder and make a place for your packages first:

| Computer | Make it | Turn it on |
| --- | --- | --- |
| Mac and Linux | `python3 -m venv .venv` | `source .venv/bin/activate` |
| Windows PowerShell | `py -m venv .venv` | `.\.venv\Scripts\Activate.ps1` |
| Windows Command Prompt | `py -m venv .venv` | `.venv\Scripts\activate.bat` |

If Ubuntu or Debian tells you that `venv` is missing, run `sudo apt install python3-venv` and try again.

Now you can add a package with `python -m pip install requests`, just swap `requests` for the one you need. Then run your code with `python main.py`. You have to turn it on again every time you open a new terminal.

## C#

1. Install the [.NET SDK](https://dotnet.microsoft.com/download).
2. Open a terminal and run `dotnet new console -o my-game`. You can swap `my-game` for the name of your project.
3. Open the `my-game` folder in [VS Code](https://code.visualstudio.com). Your code goes in `Program.cs`. If your guide gives you a whole file, delete what's in there first.
4. Run it with `dotnet run` in a terminal inside that folder.

Your guide talks about a file called `main.cs`? That's just the older name for the same file.

## Java

1. Install a [Java JDK](https://adoptium.net).
2. Make a folder, open it in [VS Code](https://code.visualstudio.com) and make a file called `Main.java`.
3. Paste this in, so you can see if it works:

```java title="Main.java"
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello!");
    }
}
```

4. Choose **Terminal > New Terminal** and run `javac *.java`, then `java Main`. The first one turns your code into something Java can run, so please do both after every change.

## Rust

1. Install Rust with [rustup](https://rustup.rs).
2. Run `cargo new my-project` in a terminal. You can swap `my-project` for the name of your project.
3. Open the `my-project` folder in [VS Code](https://code.visualstudio.com). Your code goes in `src/main.rs`.
4. Run it with `cargo run`.

The first run takes a while, because Rust builds every package you use. After that it only takes a second or two.

## No way to install things?

You're on a Chromebook or a school computer that doesn't let you install anything? Then [open a Space](#open-a-space). Node.js and Python are ready to use there. For Java, run this in the terminal first:

```sh
sudo apt update && sudo apt install -y openjdk-21-jdk
```

For Rust, run these two:

```sh
sudo apt update && sudo apt install -y build-essential
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Then open a new terminal, and you're good to go. For C#, please check out [GitHub Codespaces](https://github.com/features/codespaces), which also gives you a computer in your browser, with some free time each month.

Programs that open a window, like turtle drawings, sadly only work on your own computer.
