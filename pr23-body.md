Rebased onto main after Jerry's PR #22, which did most of the guide flags list and replaced the filter panel. This PR now only holds what PR #22 didn't do, and leaves Jerry's work as it is.

**Before:** five flagged Crescent cards and the Orpheus biography were still up, about 60 cards opened a different guide from the one they named, the Cubed page showed an empty list, several demos were gone, and SparkleTilt PCB was missing 116 pictures.

**After:** those are fixed. Jerry's filters, merges, rewrites, categories and phone layout are untouched.

## Commits (one per change)

1. **Remove the rest of the flagged Crescent cards and the Orpheus biography:** Growth, Journal, Userscript, Wallpaper and Weird Storage, added to Jerry's Crescent redirect list. The Cubed guides Jerry removed now redirect to the Cubed page, which no longer shows an empty list.
2. **Hide guides whose address redirects to another guide:** 60 guides (Portfolio, the Jolts parts, the retired Git and GitHub workshop and more). The redirects move unchanged to `src/lib/redirects.mjs`.
3. **Move Sourcing parts to Hardware and label the self-hosting guides' languages**
4. **Turn More learning resources into one resources guide for every topic**
5. **Expand Persisting container data with examples to try**
6. **Add working demos and final code for guides whose demos went offline:** Geometric Pattern, Pomodoro App, That Was Easy and the particle simulation get live demos on this site; Sketch Together gets its final code; Kuizzy explains how to run its code.
7. **Put back the 116 pictures missing from SparkleTilt PCB** (from the Internet Archive; the image upload job moves them to the CDN after merge)

## Dropped because PR #22 already did it

The filter fix (Jerry's new filters already read the address once), the deletions he made, the new Servers, APIs, Apps and General topics (he made a Servers and APIs section under Web instead), the language labels he added, the Deploying, HTML and quote generator merges, the CSS, JavaScript and Help Orpheus rewrites, the jam wording and `video_kind` change, and the bubble tea removal.

## Checks

`astro build` passes with PR #20 merged in too. Screenshots of the new demos:

![Particle simulation demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-particle-demo.png)
![Pomodoro demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-pomodoro-demo.png)
![That Was Easy demo](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-easy-demo.png)
![Cubed program page](https://raw.githubusercontent.com/fazin-ahamed/hackclub-guides/media-upload-queue-og/pr22-cubed.png)
