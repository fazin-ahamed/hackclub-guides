Fixes the library filters, which stopped responding to clicks, and works through the guide flags list.

**Before:** clicking a topic, level or program in the filter panel did nothing, See all on a home page row did nothing, and the phone filter panel looked dead. Some cards (like Portfolio) opened a different guide from the one they named, and many guides sat under Web by mistake.

**After:** filters, See all and the phone panel all work. Every card opens the guide it names. Guides live in new Servers, APIs, Apps and General topics where they belong, and the flagged guides are deleted, merged, expanded or fixed.

**Why the filters broke:** the code that reads filters from the address also read the topic back right after setting it. In Svelte 5 that made it run again on every click and put back what the address said, so every choice was undone at once. It now reads the address once.

## Commits (one per change)

1. **Make the library filters respond to clicks**
2. **Remove the guides flagged for deletion:** 6 Cubed pages, Orpheus, Software in Stardance 101 and 16 Crescent cards. Old links redirect to the program page.
3. **Hide guides whose address redirects to another guide:** about 60 guides (Portfolio, the Jolts parts, retired Git and GitHub, and more) had a redirect but still showed as cards. Redirects now live in `src/lib/redirects.mjs`, and every list leaves those guides out.
4. **Add Servers, APIs, Apps and General topics and move guides into them:** plus Sprig's first game to Games; Set Up a Pi, Line Following Robot, Sourcing parts and EasyEDA to Hardware; Reading the Internet, Stock Visualizer and opentui to Terminal.
5. **Show the languages on guides that left them out:** 12 guides. Generative art links its live editor, and its videos play.
6. **Merge Deploying a Site into Deploying Websites**
7. **Merge HTML Basics and the HTML guide into one fuller guide**
8. **Expand CSS Basics**
9. **Expand JavaScript Basics**, with a to-do list to build
10. **Merge the two quote generator workshops into one guide** (React and Flask parts)
11. **Call Oscillart and Design Your Own Digital Store guides, not jams**, and a `video_kind: demo` field so Oscillart's video isn't called a walkthrough
12. **Take the free bubble tea offer out of Personal Website**
13. **Turn More learning resources into one resources guide for every topic**
14. **Rework Help Orpheus into a proper SQL injection lesson**
15. **Expand Persisting container data**
16. **Fix the missing and broken demo and code links:** final code in `examples/` and live demos for Geometric Pattern, Pomodoro App, That Was Easy and the particle simulation; Sketch Together's final code; Kuizzy and Simple Calculator links.
17. **Put back the 116 pictures missing from SparkleTilt PCB** (from the Internet Archive; the image upload job moves them to the CDN after merge)
18. **Add a That was easy sound for the That Was Easy demo**

## Decisions on the questions in the list

- **IoT with Arduino:** stays in both Hardware and Web, since half of it is the web page.
- **AI trip planner:** stays in AI. It's a build, and Clubs is about running a club.
- **Preface:** kept, under General. It's good advice for anyone starting out.
- **Hardlinks and Instant Moves:** a Cloudfall self-hosting guide about moving media files without copying them. Now under Servers.
- **Resources:** one Learning resources guide with a section per topic, rather than one guide per topic, so it's one place to add to.
- **Rust Improvement Engine:** it's a Chrome extension in JavaScript (Rust is only the joke), so it stays in Web and now says so.
- **Git and GitHub:** that workshop is retired and already redirected to the newer Git & GitHub guide in the Git and GitHub group. Its card is gone now.
- **3D club lofi animation and AI game in 40 lines:** these were removed on 19 December because they only worked on Replit. Not brought back here.

## Checks

- Jam guides compared against hackclub/jams: 3D Worlds, the Snowglobe and the AI Trip Planner match their originals. The only gaps elsewhere were changed on purpose (Replit steps, expired offers), apart from SparkleTilt's pictures.
- `astro build` passes (458 pages). Filters checked in a browser: picking Servers shows 14 guides and adds `?topic=Servers` to the address, adding Beginner narrows it to 13, See all on the Web row shows 96, and on a phone the Filters panel picks APIs and its Show button lists 11.

## Screenshots

**Filter panel, after clicking Servers**

![Filter panel with Servers picked](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-filter-desktop.png)

**Phone: the Filters panel, then its results**

<img src="https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-filter-phone-panel.png" width="300" alt="Phone filter panel with APIs picked"> <img src="https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-filter-phone-results.png" width="300" alt="Phone results for APIs">

**New Servers topic in the sidebar**

![Self-hosting under Servers](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-servers-sidebar.png)

**Reworked and merged guides**

![HTML Basics](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-html-basics.png)
![Help Orpheus](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-help-orpheus.png)
![Quote Generator](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-quote-generator.png)
![Learning resources](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-learning-resources.png)
![Deploying Websites](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-deploying.png)

**New live demos**

![Particle simulation demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-particle-demo.png)
![Pomodoro demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-pomodoro-demo.png)
![That Was Easy demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-easy-demo.png)

**Cubed page without its removed guides**

![Cubed program page](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-cubed.png)
