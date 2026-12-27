---
title: "USB hub: ordering"
description: Run the DRC, then order your USB hub as an assembled PCBA from JLCPCB with the right color, finish, quantity, and BOM settings.
topics: [Hardware]
category: "USB hub"
order: 4
difficulty: beginner
time: "1 hour"
source: https://github.com/hackclub/macondo/blob/main/content/docs/en/usb-hub/ordering.md
license: none
ysws: macondo
---
# Ordering

:::note[What you'll do here]
You'll run a design rule check (DRC) and get a quote for assembly. You can stop at the quote. Manufacturing, parts, assembly and shipping cost money.
:::

:::caution[Before you order]
The videos show a simplified practice board. A clean DRC can't tell you whether a USB port supplies power at the right time. Check the [clock and downstream power circuit](/guides/macondo-docs-en-usb-hub-schematics/) with an experienced builder first. Keep the example with always-powered USB-C outputs on screen only.
:::

Now that our board is finished, it's time to get it ordered! We're going for PCBA, which stands for Printed Circuit Board Assembly, because we're having the board assembled for us. This is perfect since we have some tiny, fine-pitch components that are hard to hand-solder, especially if you're just starting out.

But before we hit that order button, there's one small but very important check we always run first: the DRC.

### DRC

The Design Rule Checker, or DRC for short, is a tool that scans your design for any issues that could cause problems during manufacturing. It checks things like whether different nets are accidentally connected or if something else might prevent your board from being made correctly.

Running the DRC is easy. Just click on DRC in the bottom bar, then hit Check DRC.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2123-12.1039924.mp4" type="video/mp4">
</video>

If you see a Differential Pair Error, select it to find the affected USB data pair. Check whether the problem is the spacing, width or length difference between the two traces.

Open **Design → Design Rules → Differential Pair** and check the units and limits. The video changes the tolerance for one example. On your board, keep the traces close together and shorten unnecessary detours. For a length mismatch, use [Route → Differential Pair Equal Length Tuning](https://prodocs.easyeda.com/en/pcb/route-differential-pair-equal-length-tuning/) on the shorter trace.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2124-07.0257039.mp4" type="video/mp4">
</video>

Rebuild the copper areas with **Shift + B** and click **Check DRC** again. Resolve any remaining errors before uploading the design.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2124-56.2626131.mp4" type="video/mp4">
</video>

If you still see some DRC errors, try googling them to find a solution. If that doesn't help, ask in forums or, if you're in the Hack Club Slack, drop a question in the `#electronics` channel.

### Ordering from JLCPCB

With the DRC clean, you're ready to send the board off. To place your order, click the Order PCB button on the top bar. It will ask if you want to run the DRC one more time, so go ahead and check it just to be safe. Then click Confirm on the next dialog and you will be redirected to JLCPCB, where your PCB will be automatically uploaded.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2131-45.1865201.mp4" type="video/mp4">
</video>

First check the board outline, dimensions, layer count and quantity against your design. Then you can pick your PCB Color and Surface Finish.

![JLCPCB's order page with the board preview and PCB settings](https://cdn.hackclub.com/01a2b4a4-8994-706f-9229-3c165cfc6dcd/Pasted-20image-2020260218163322.webp)

PCB Color is pretty straightforward. It decides the color of your board. The default is green, which already looks great, but you can pick any color you like. In my opinion, green, black, and white look the coolest.

![The same board in white, green and black](https://cdn.hackclub.com/01a2b4a4-90da-7c5e-a3da-e6bd98de7aba/Pasted-20image-2020260218163850.webp)

Surface Finish refers to how the exposed pads on your PCB are coated. HASL is the default and gives a silver finish. HASL Lead Free is the same but without lead, and ENIG gives a gold finish. For this project, I recommend using HASL, though you can choose the Lead Free option if you prefer.

Next, scroll down and select the PCB Assembly option. I chose Economic assembly and two assembled boards for the example. Check which options are available for your parts and how many boards you actually want assembled.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2139-57.9695767.mp4" type="video/mp4">
</video>

Continue to the bill of materials (BOM). Check each part number, value, package and quantity, including anything left unselected. In the [assembly preview](https://jlcpcb.com/help/article/common-pcba-after-sales-issues-and-faq), check the connectors face outward and pin 1 of the chip matches your layout.

<video controls muted playsinline>
  <source src="https://fallout.hackclub.com/docs-assets/guided-projects/usb-hub/20260218-2143-05.3479768.mp4" type="video/mp4">
</video>

On the quote page, describe the board accurately, for example “USB 2.0 hub”. Check the price breakdown before saving it to your cart.

![JLCPCB's product description menu with DIY selected](https://cdn.hackclub.com/01a2b4a4-9a46-7214-8a14-96cfdfd382be/Pasted-20image-2020260218164615.webp)

If you decide to order, check the final total including delivery and any taxes before paying.
