---
title: "Storyboard Quickstart Guide"
description: "Set up Ren'Py and GitHub, write branching dialogue, and export a visual novel to share."
type: guide
authors:
  - { name: "kat", github: "ikealoverkat" }
  - { name: "kaylee", github: "kaylz-d" }
source: "https://github.com/hackclub/storyboard/blob/v3/src/lib/docs/quickstart.md"
license: none
ysws: storyboard
topics: [Games]
category: "Visual novels"
difficulty: beginner
time: "1 hour"
imported: true
changed: rewritten
---

This quickstart by @lilyn walks through setting up Ren'Py and GitHub, writing a short branching story, and exporting a visual novel. You can also use it as a reference while building your own project.

## 1. Set up GitHub

1. Create an account on [GitHub](https://github.com/) if you need one. Install [GitHub Desktop](https://desktop.github.com/) and sign in.
2. Choose **File > New Repository**. Give your story a name and pick a local path you can find again. GitHub Desktop creates a folder with the repository name inside that path.
3. Choose **Create Repository**, then **Publish repository**. You can keep the source private and still share a playable version later.

![GitHub Desktop's Create a new repository window](https://cdn.hackclub.com/01a2b495-b591-7bb6-8751-cbcd03799df7/image2.png)

## 2. Set up Ren'Py

Download [Ren'Py](https://www.renpy.org/) for your computer, unpack it and open the launcher.

![The Ren'Py launcher with a list of projects](https://cdn.hackclub.com/01a2b495-bd65-7b43-bba3-11ad66af91b3/image3.png)

In **Preferences**, set **Projects Directory** to the new repository folder. Return to the launcher and choose **Create New Project**. Pick a name, resolution and accent color. Leave the new project folder inside the repo.

I like 1920 × 1080. Here's a rough guide to sprite sizes if you're drawing your own characters.

| Project resolution | Height (in px) | Width (in px) |
| :---- | :---- | :---- |
| 1280x720 | 615 | 475 |
| 1920x1080 (recommended) | 900  | 600  |
| 2560x1440 | 1225 | 950 |
| 3840x2160 | 1800 | 1400 |

Try a few sizes. You want to see your character's face even with the dialogue box open!

## 3. Find your script

In [VS Code](https://code.visualstudio.com/), choose **File > Open Folder** and select the new Ren'Py project. Look inside `game` for `script.rpy` and the `images` folder.

![VS Code's File menu with Open Folder](https://cdn.hackclub.com/01a2b495-cc09-7a41-8834-786e155595d9/image4.png)

## 4. Save your first commit

In GitHub Desktop, check the files under **Changes**. Write a short summary like “Start my visual novel” and click **Commit to main**.

![The commit box in GitHub Desktop with a summary and a description](https://cdn.hackclub.com/01a2b495-d70b-78ff-a61b-fddc28dc0e15/image5.png)

Click **Push origin** to send the commit to GitHub. Repeat when you get a new scene working.

## 5. Change expressions and branch the story

Let's give our main character a reunion that can go two very different ways. First, put a background called `bg room.png` and two transparent drawings called `eileen happy.png` and `eileen sad.png` in `game/images`. Quick sketches are fine! Ren'Py uses the file names without the extension as image names.

No art yet? Put these three temporary definitions at the top of `script.rpy` instead. Remove them when you add the pictures.

```text
image bg room = Solid("#302846")
image eileen happy = Text(":)", size=120, color="#fff")
image eileen sad = Text(":(", size=120, color="#fff")
```

Replace the starter story with the following script. Keep any temporary image definitions above it.

```text
define e = Character("Eileen")

label start:
    scene bg room
    show eileen happy at truecenter
    e "I am so happy to see you all!"
    show eileen sad
    e "But why didn't you guys tell me you were coming back?"

    menu:
        "Hug them":
            jump hug
        "Run away crying":
            jump runaway

label hug:
    show eileen happy
    e "COME HERE GUYS WAHHHH"
    e "I NEED A HUG"
    return

label runaway:
    e "You guys-"
    e "You aren't real!"
    e "My friends wouldn't do that!"
    e "Catch me if you can losers!"
    hide eileen
    "Eileen ran away."
    return
```

- `define e` gives us a short name to put before Eileen's lines. A line without a speaker is narration, like the final line in `runaway`.
- `label start:` is where the story begins. `scene bg room` clears the scene and sets our background.
- `show eileen sad` replaces `eileen happy` because both images have the same first word, or *tag*, `eileen`. Use `hide eileen` when she actually leaves the scene.
- `menu:` offers two choices. Each `jump` sends the player to a label at the left margin. The `return` at the end of each branch takes us back to the main menu.

![A line of narration in a text box over a picture of fire](https://cdn.hackclub.com/01a2b495-f45f-715c-9b80-1757c8e2c1e3/image7.png)

Choose **Launch Project** and try both endings. Does the smile turn into a frown before you choose? Does Eileen disappear only when she runs away? In the game, press **Shift+R** to turn on auto-reload while you edit. Commit and push when both paths work.

## 6. Shape it!

Change the reunion to a scene of your own. Give the character one more expression and add a third choice. What does the player learn in this ending that they couldn't learn in the others?

### Find sprites and backgrounds

Don't want to draw everything yourself? These libraries help. Read the license on each page before you use something, and credit the artist.

| Library | What it's good for |
| --- | --- |
| [Free VN Backgrounds Starter Pack](https://potat0master.itch.io/free-visual-novel-backgrounds-starter-pack) | Backgrounds |
| [Visual Novel Sprites (Male) by Chulang](https://chulagames.itch.io/visualnovelspritebychulang) | Building your own male characters, made without AI |
| [Visual Novel Sprites (Female) by Chulang](https://chulagames.itch.io/visual-novel-sprites-by-chulang) | Building your own female characters, made without AI |
| [Kinetic Text Tags](https://wattson.itch.io/kinetic-text-tags) | Text that trembles, bounces or explodes |
| [Lemma Soft Forums](https://lemmasoft.renai.us/forums/viewtopic.php?f=52&t=17302) | Asking people who had the same problem as you |

## 7. Build for the web

Select the project in the launcher. Open **Web** or **Web (Beta)**, install web support if prompted, then choose **Build and Open in Browser**. Test your choices in that browser tab. If a picture is missing, compare the file name and the name after `show`.

Keep the file ending in `-web.zip` in the `-dists` folder next to your project. [Ren'Py's web builder](https://www.renpy.org/doc/html/web.html) packages everything for you. You can use **Build Distributions** separately if you also want desktop downloads.

## 8. Share your visual novel

1. Sign in to [itch.io](https://itch.io), open your dashboard and click **Create new project**.
2. Give it a title and a short description. Choose **HTML** for the kind of project, upload the intact `-web.zip` and tick **This file will be played in the browser**.
3. Save as a draft and click **View page**. Try the game and check that you can see the dialogue and choices. You can add a banner or background with **Edit theme**.

![The itch.io bar with the Edit game and Edit theme buttons](https://cdn.hackclub.com/01a2b496-2140-7515-87d4-d184b1f9096d/image11.png)

When you're happy with it, edit the page, set visibility to **Public** and save.

![The itch.io visibility setting on Public](https://cdn.hackclub.com/01a2b496-2e59-7dc8-9eb1-67e60aa19f27/image12.png)

Hooray! Now send a friend the link and see which ending they pick.
