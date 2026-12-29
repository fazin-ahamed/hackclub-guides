---
title: "Make your first commit with Git"
description: "Edit a README, make a Git commit in VS Code or Codespaces and check it on GitHub."
type: guide
authors:
  - { name: "Hack Club" }
source: "https://docs.google.com/presentation/d/1Bvlc6PLaPOWEu_K9H2rqyYPyxSbU_-iYkh6T2AW9Kf4/edit"
topics: [Tools]
languages: ["Shell"]
difficulty: beginner
time: "45 minutes"
finish: false
imported: true
changed: rewritten
---

## Set up your editor

Download [VS Code](https://code.visualstudio.com/download) and [Git](https://git-scm.com/downloads). If you can't install programs, make the repo first and use the Codespaces option below.

## Make a repo

A repository, or repo, is a place that keeps all your code. It can be public or private.

1. Go to [github.com](https://github.com), sign in and click the green **New** button.
2. Give it a name and a short description. Choose who can see it. A private repo works fine for this guide.
3. Add a README, which is where you write what the project is and how to use it.
4. Pick a `.gitignore` for your language if you know it.
5. Choose a licence if you want to grant others permission to reuse your work, then click **Create repository**.

## Open the repo

**On your computer**, click **Code → HTTPS** on GitHub and copy the URL. In a terminal, replace the example URL with yours and run the following command.

```bash
git clone https://github.com/YOUR_NAME/YOUR_REPO.git
```

Cloning downloads a working copy and its history. In VS Code choose **File → Open Folder** and select the new folder.

**In Codespaces**, open the repo on GitHub, click **Code → Codespaces → Create codespace on main**. The repo opens in a browser editor, ready to use.

## Check your Git name and email

Choose **Terminal → New Terminal** in the editor. Check which name and email Git will put on your commits.

```bash
git config user.name
git config user.email
```

If either value is missing or wrong, set it for this repo. Replace both examples. The email goes into the commit history, so use the no-reply address from GitHub's email settings if you want to keep yours private.

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
```

## Commit

A commit is a snapshot of the changes you choose. Let's make one!

1. Open `README.md`, add a sentence about what you want to build and save the file.
2. Open **Source Control** and click `README.md` to see your edit highlighted. Click **+** beside the file to stage it. Only staged changes go into the commit.
3. Type `Describe the project in the README` in the message box and click **Commit**. You now have a local snapshot.
4. Choose **… → Push** in Source Control or run `git push` in the terminal. Complete GitHub sign-in if asked.
5. Refresh the repo page on GitHub. You should see your sentence and commit message. Click the message to see exactly what changed.

## Branches

A branch is a separate copy of the code where you can experiment, like copying a shared document before editing it. If you and a friend each work on a branch, a mistake in one doesn't break the working code on `main`. When your feature works, merge it back. If both branches changed the same lines, Git asks you to resolve the conflict line by line.

## Optional time tracking

If you’d also like to track your coding time, follow the [Hackatime setup for VS Code](https://hackatime.hackclub.com/docs/editors/vs-code). Keep your API key out of the repository. After editing a file, check your dashboard for the project.
