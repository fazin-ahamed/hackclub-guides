---
title: "Light an LED with the right resistor"
description: "Build a simple LED circuit and calculate the resistor that protects it."
type: guide
authors:
  - { name: "Hack Club" }
source: "https://github.com/hackclub/OnBoard/blob/main/examples/ingredients/led.md"
license: none
ysws: onboard
topics: ["Hardware"]
languages: []
difficulty: beginner
time: "10 minutes"
finish: false
imported: true
changed: rewritten
---

## A single LED

Here's a simple LED circuit with a battery and [resistor](#resistors):

![A circuit with a battery, a resistor and an LED in a loop](https://cdn.hackclub.com/01a2b489-634c-773b-97c8-0e4c74deac18/0screenshot_2024-03-02_at_09.55.48.png)

### Color

LEDs come in multiple colors, from red to blue to green to white. Some LEDs are even IR or UV, so if you want something visible to the human eye make sure you're getting the color you want.

The datasheet often gives the wavelength in nanometers (nm) and the forward voltage at a particular current. Different colors can have different forward voltages.

### Resistors

Once an LED starts conducting, a small increase in voltage can make a big difference to the current. A resistor in series limits that current.

Use `R = (V - Vf) / I`. Here `V` is the supply voltage, `Vf` is the LED's forward voltage at your chosen current, and `I` is that current **in amps**. Check the LED's datasheet and choose a current below its rating.

For example, suppose we have a 5 V supply and a red LED with a forward voltage of about 2 V at 10 mA. That leaves 3 V across the resistor. Convert 10 mA to 0.010 A, then divide.

```text
R = (5 - 2) / 0.010 = 300 Ω
```

If you have a 330 Ω resistor, use that slightly larger value. You'll get about 3 / 330 = 0.0091 A, or 9.1 mA. The resistor dissipates about 0.027 W, well within a ¼ W resistor's rating.

### Wire it up

1. With the power off, connect the positive side of the supply to one end of the resistor.
2. Connect the other end to the LED's **anode**. On a new round through-hole LED this is usually the longer leg.
3. Connect the **cathode** to the negative side of the supply. It's usually the shorter leg, next to the flat side of the case. In the diagram, the bar on the LED symbol marks the cathode.

Turn on the supply. If the LED stays dark, switch it off and check the polarity against the datasheet and the connections in your loop. Keep the resistor in the circuit.

### Shine-through LEDs

A reverse-mount LED points toward the board. If you want light to shine through the board, leave a window free of copper on every layer and check the effect on a sample of your board material.
