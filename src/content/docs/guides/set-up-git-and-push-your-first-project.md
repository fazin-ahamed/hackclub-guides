---
title: "Set up Git and push your first project"
description: "Install Git, make your first commit and push a project to GitHub."
type: guide
authors:
  - { name: "Utkarsh Chandel", github: "utkarshimo" }
source: "https://github.com/hackclub/Alchemize/blob/main/src/routes/docs/markdown/getting-started/Setting%20Up%20Git.md"
ysws: alchemize
topics: [Tools]
languages: []
difficulty: beginner
time: "20 minutes"
finish: false
imported: true
changed: rewritten
---

If you've never used Git before, don't worry. Git is just a giant save button for your projects.

Instead of ending up with folders like:

```text
project-final
project-final-v2
project-final-v2-final
project-final-v2-final-REAL
project-final-v2-final-REAL-fixed
```

Git keeps track of your changes for you.

---

## Step 1: Install Git

Download and install Git from:

https://git-scm.com/downloads

After installation, open a terminal and run:

```bash
git --version
```

If you see a version number, you're ready to go.

---

## Step 2: Tell Git Who You Are

Run these commands once:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Example:

```bash
git config --global user.name "Ada Lovelace"
git config --global user.email "ada@example.com"
```

Every commit you make will be tagged with this information. For privacy, you can use the no-reply address from your GitHub email settings.

---

## Step 3: Create a Repository

In a terminal, change into your project folder. If you don't have one yet, run `mkdir my-awesome-project` first.

```bash
cd my-awesome-project
```

Initialize Git:

```bash
git init
```

Git is now watching your project.

---

## Step 4: Make Something

Open the folder in your editor. Create a file called `README.md` and write a couple of lines about your project. If you already have a README, add a sentence about how to start the project.

```md
# Potato-powered OS

A tiny experiment in making a potato look like a computer.
```

Before you stage anything, create a file called `.gitignore`. Add patterns for files you want Git to leave out. For example, these keep local secrets and installed packages out of a new JavaScript project.

```text
.env
node_modules/
```

Save both files. Ignoring a file won't remove it from Git if you've already committed it.

---

## Step 5: Check What Changed

Run:

```bash
git status
```

Look for `README.md` and `.gitignore` in the list. If you see credentials or private files, add their paths to `.gitignore` and check again.

You'll probably be seeing this command a lot.

---

## Step 6: Stage Your Changes

Tell Git which files you want to save:

```bash
git add README.md .gitignore
git diff --staged
```

If you already have project files, stage those too before committing. For a web page, for example, run `git add index.html style.css script.js` using your actual filenames. Run `git diff --staged` again and make sure everything you want to share is there. Press `q` if the output opens in a pager.

---

## Step 7: Commit

A commit is a snapshot of your project.

Create one with:

```bash
git commit -m "Describe the project and ignore local files"
```

Make that message describe what changed. Save “Fix login bug” or “Teach toaster to speak Rust” for the commits that do those things.

Future-you will thank present-you.

---

## Step 8: Create a GitHub Repository

Sign in and [create a new repository](https://github.com/new). Choose who can see it and leave the README, license and `.gitignore` options blank so the repository starts empty.

You can call it whatever you want.

Examples:

* endless-runner
* offline-notes
* potato-powered-os

Copy the repository URL.

It will look something like:

```text
https://github.com/username/project-name.git
```

---

## Step 9: Connect Your Local Repository

Replace the URL below with your own:

```bash
git remote add origin https://github.com/username/project-name.git
```

This tells Git where your project lives online.

---

## Step 10: Push Your Code

Your commit name and email don't sign you in. For HTTPS, install [GitHub CLI](https://cli.github.com/) and run `gh auth login`. Choose **GitHub.com**, then **HTTPS**, agree to authenticate Git and follow the browser sign-in. If a push asks for a password in the terminal, cancel with Ctrl+C, [check your Git credentials](https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git) and retry. GitHub doesn't accept account passwords for Git pushes.

Rename your branch to `main` and send it to GitHub. The `-u` connects the local branch to the remote one, so next time you can just run `git push`.

```bash
git branch -M main
git push -u origin main
```

Refresh the repository page. You should see the README you wrote and your first commit message.

Congratulations. You've joined the global tradition of staring at terminal windows and feeling powerful.

---

## Everyday Workflow

Try adding a line to the README. For other changes, substitute the files you edited and a message that describes the change.

```bash
git status
git add README.md
git diff --staged
git commit -m "Explain how to start the project"
git push
```

That's it.

Code.

Commit.

Push.

Repeat.

---

## Useful Commands

See changed files:

```bash
git status
```

See commit history:

```bash
git log
```

See what changed:

```bash
git diff
```

Pull the latest changes:

```bash
git pull
```
