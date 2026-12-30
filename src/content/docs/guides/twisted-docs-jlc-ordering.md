---
title: "Order a PCB with Assembly from JLCPCB"
description: "Export your EasyEDA design, match the parts and check their placement before ordering an assembled board."
topics: ["Tools", "Hardware"]
category: "Hardware"
ysws: twisted
difficulty: beginner
time: "1 hour"
source: https://github.com/hackclub/twisted-docs/blob/main/content/Hardware/Resources/jlc-ordering.md
license: none
finish: false
changed: rewritten
---

First time ordering from JLCPCB, or PCBs in general? Or do you just need a refresher on ordering PCBs? Either way, you’re in the right place! 

We'll use EasyEDA to prepare an assembly order. You can stop at the final quote without buying anything.

## 1. Getting Gerbers

PCB factories use **Gerbers** for layers like copper, solder mask, silkscreen and the outline. The drill files specify the holes. Export them together from the same revision of your board.

In EasyEDA Standard, open the PCB view and choose

> File>Export>PCB Fabrication File(Gerber).

Run the design rule check (DRC) and fix errors before exporting.

![EasyEDA's File menu with Export and PCB Fabrication File (Gerber)](https://cdn.hackclub.com/01a2b49c-4eef-7d12-a902-569e76a5c943/0c7636de3e8bfdc9d81aa68422c288ad41d1bf29_image.webp)

For factory assembly (PCBA), you'll also need the bill of materials (BOM), which lists the parts, and a pick and place file (CPL), which lists their positions. Export both from the same design.

> File>Export>Bill of Materials(BOM)

> File>Export>Pick and Place File

## 2. Uploading to JLCPCB

Upload the zip of Gerbers and drills to [JLCPCB](https://jlcpcb.com/). Keep the BOM and CPL separate for step 3. Check the preview against your PCB editor, including the outline, holes and cutouts.

### What the Heck are These Settings?

PCB fabs have **a lot** of settings for board manufacturing, and JLCPCB is no exception. Here’s a rundown on what each section means:

### Base Options

![Base options](https://cdn.hackclub.com/01a2b49c-5776-7b0d-abb8-29aa470644c2/a2f0257d86f0aeb3abca08284b392246b3ff49cf_image.webp)

- **Base material and layers** should match your design. For example, you might have designed a two-layer FR-4 board.
- **Dimensions** should match the measurements in your editor. Stop if the outline is missing or the size looks off.
- **PCB quantity** is the number of boards to fabricate. You may want fewer assembled.
- **Product type** should describe what you're building.

### PCB Specifications

![PCB specs](https://cdn.hackclub.com/01a2b49c-602b-7495-b87f-def7920e4b37/3c5dd479c7629b6b231ef8e899ab16d455d9db8c_image.webp)

For one individual design choose **Single PCB**. Match the thickness, material and surface finish to your design, especially if you have edge connectors or a tight case. Compare the quoted price and timing for different colours. Change high-spec options only when your design needs them.

![JLCPCB's High-spec Options with the default choices](https://cdn.hackclub.com/01a2b49c-6a0f-78bf-afbc-4f2c8cfd446c/5206e96557b4b3956db3fd0cfb81edbc627e9483_image.webp)

## 3. PCB Assembly

If you're ordering bare boards, skip to the cart. Otherwise enable assembly and follow the [PCBA order flow](https://jlcpcb.com/help/article/how-do-i-place-a-pcba-order).

![Assembly options](https://cdn.hackclub.com/01a2b49c-71f4-793c-adf0-22c9c5fce395/a6fe8bd721b5c5fb98e09f8cdc78c75afb591e4b_assembly.webp)

Choose the assembly service that supports your parts, board dimensions and assembly side. Set the number of boards to assemble. If you select **Confirm Parts Placement**, remember to review the manufacturer's placement file when it arrives.

Click **Next** and upload the BOM and CPL you exported in step 1. Map the designator column in each file to the component references on your board, like `R1` and `U1`.

![BOM Upload](https://cdn.hackclub.com/01a2b49c-7bb3-7cae-966b-9ffc689c60ab/712ec605dca59fa99ae56a22f0a1125befd9a068_bom.webp)

### Match the parts

For every row, check the selected part number, value, package and available stock against your BOM. Use **Search** for missing matches. **Do Not Place** leaves those pads empty, so use it only for parts you're deliberately leaving out or soldering yourself. Resolve any unexpected missing designators before continuing.

![Orientation](https://cdn.hackclub.com/01a2b49c-84b5-7a28-88f8-8e10b8b27b32/9cdf44ed3edd19917da5a82fa9920a7c4790a1d0_orientation.webp)

### Check orientation

Compare the placement preview to the layout one side at a time. Check that every part sits on its pads. Use the datasheet and your footprint to check pin 1 on chips, the cathode on LEDs and diodes, and the polarity of polarized capacitors. Fix incorrect rotations or offsets before continuing. Re-export and upload the files together if you change the design.

## 4. Review your quote

Check the selected parts list, the number of assembled boards and the cost breakdown. Add the board to your cart and compare delivery options and any fees for your destination. Save the quote and the matching design files. That's a complete assembly estimate!

If you decide to buy the boards, finish checkout and watch [My Orders](https://jlcpcb.com/user-center/orders/) for questions. If you requested [placement confirmation](https://jlcpcb.com/help/article/how-to-check-and-confirm-parts-placement-before-assembly), check that file against the board before approving it.
