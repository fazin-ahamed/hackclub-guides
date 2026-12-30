---
title: "Build a four-key USB MIDI controller"
description: "Lay out a four-key Raspberry Pi Pico board in KiCad and use CircuitPython to send MIDI notes over USB."
type: guide
authors:
  - { name: "Nimit Vijayvargee", github: "nimitvijayvargee" }
  - { name: "Aarav J", github: "aaravjhamb" }
source: "https://github.com/hackclub/mini-midi-magic/blob/main/GUIDE.md"
license: MIT
credits:
  - { name: "Hack Club", for: "Original guide text and schematic illustrations", url: "https://github.com/hackclub/mini-midi-magic" }
ysws: mini-midi-magic
topics: [Hardware]
tags: ["raspberry pi pico", "circuitpython"]
category: "Keyboards and macropads"
languages: [CircuitPython]
difficulty: intermediate
time: "10-15 hours"
finish: false
changed: improved
---

Let's build the smallest playable part of this instrument first. We'll wire four switches to an original Raspberry Pi Pico, turn that circuit into a PCB and send MIDI note-on and note-off messages to a computer. You can try the circuit on a breadboard before ordering a board.

The photos show the larger Mini MIDI Magic design. Its encoders, display and audio DAC are optional experiments. Follow the four-key wiring below for the first build. Your computer will make the sound.

## Start a KiCad project

You'll need a Raspberry Pi Pico (RP2040) with headers, two matching 20-pin sockets, four PCB-mount MX switches with keycaps, four through-hole 1N4148 diodes and a micro-USB data cable. For assembly, get soldering tools, a multimeter and insulating standoffs with matching screws.

Choose **File → New Project** in [KiCad](https://www.kicad.org/). Open the schematic and press **A** to place one `MCU_Module:RaspberryPi_Pico`, four `Switch:SW_Push` symbols and four `Device:D` symbols. Set the diode values to `1N4148`. Use **W** for wires and **L** for local net labels. Identical labels on this sheet connect together.

## The larger design at a glance

| Part | What it does in this design |
| --- | --- |
| Pico-compatible microcontroller | Reads controls and sends USB MIDI |
| Key matrix with 1N4148 diodes | Scans a set of keys while using fewer GPIO pins |
| EC11 rotary encoders | Adds two rotation signals and a push switch per encoder |
| ST7735R TFT display | Shows a simple interface over SPI |
| PCM5100 I²S DAC | Converts digital audio data to analog audio |

The exact parts and pin assignments in the pictures come from the original guide. Similar modules can use different connectors, pin names, power requirements, and library support.

## Power and ground

For the four switches, the Pico takes power directly from its USB connector. No external supply is needed. The picture shows the power rails for the larger design. Only add them if you are building those optional circuits and have checked each module's requirements.

![Example schematic showing power, ground, analog ground, and 3.3 V connections for the Pico-compatible board](https://cdn.hackclub.com/01a2b4a5-8e9e-7da7-a81e-c1cc7dc942d3/picognd.png)

## Scan keys with a matrix

A matrix arranges switches into rows and columns. The microcontroller activates one side and reads the other to find the pressed key. In the example, a 6 by 6 matrix can read up to 36 switches with 12 GPIO pins instead of one pin per switch.

When several keys are pressed at once, current can take unintended paths through the matrix and make phantom presses appear. A diode in series with each switch helps prevent that ghosting. The example uses 1N4148 diodes and a row-to-column orientation. Pick one direction, keep it consistent, and make the matching firmware setting agree with the schematic.

![Example row-to-column switch matrix with a diode at each key](https://cdn.hackclub.com/01a2b4a5-9630-7893-a754-f10120c77d47/switchmatrix.png)

![Example matrix rows and columns connected to the microcontroller](https://cdn.hackclub.com/01a2b4a5-9e8e-7f06-921a-fef5675650b2/switchmatrixmcu.png)

### Wire your four keys

Each row goes through a switch and then the diode's anode. The banded end of each diode (cathode, the bar on the symbol) goes to a column. Use the Pico's **GPIO names** to make these four paths.

| Key | Row → switch → diode | Banded end goes to |
| --- | --- | --- |
| Top left | GP0 → SW1 → D1 | GP2 |
| Top right | GP0 → SW2 → D2 | GP3 |
| Bottom left | GP1 → SW3 → D3 | GP2 |
| Bottom right | GP1 → SW4 → D4 | GP3 |

Mark unused pins with **Q**. Skip to [the schematic checks](#make-the-schematic-readable) if you're building just the keys.

## Optional controls for the larger board

### Connect rotary encoders

The example uses EC11 encoders. Their A and B pins go to two GPIO inputs; the microcontroller uses the changing signal order to determine direction. The center pin and mounting pins are connected as shown in the example schematic. Each encoder's push switch can be treated like another key in the switch matrix, with a diode oriented the same way as the other keys.

Check the encoder's datasheet and the exact symbol pin names before wiring a different model. Mechanical mounting pins may be separate from electrical pins.

![EC11 rotary encoder symbol used in the example](https://cdn.hackclub.com/01a2b4a5-a81b-7626-b154-e5ac10c67931/encodersymbol.png)

![Example A and B encoder signals connected to GPIO pins](https://cdn.hackclub.com/01a2b4a5-ae6a-77df-a639-baf44e2ad157/encoderpins.png)

![Example encoder push switches added to the key matrix](https://cdn.hackclub.com/01a2b4a5-b5f8-76c2-a2f5-645b659917b3/encoderbuttons.png)

### Add an SPI display

The example display is an ST7735R TFT module. The connector in the source design labels the backlight, serial clock, serial data, data/command, reset, chip select, ground, and supply pins. On a common SPI module, SCK is the clock and SDA is the data sent from the microcontroller; names and pin order vary, so use the documentation for your specific screen.

Give the display its own GPIO for data/command, reset, and chip select. If another device such as an SD card shares the SPI bus, clock and data lines can be shared while each device gets a separate chip-select line.

![ST7735R display connector in the example schematic](https://cdn.hackclub.com/01a2b4a5-be25-7c24-b2a9-c14ef468cfe6/st7735rheader.png)

![Example SPI clock and data connections for the display](https://cdn.hackclub.com/01a2b4a5-c479-74d2-97f8-e6dfc46adc18/spimcu1.png)

![Example display control and chip-select connections to the microcontroller](https://cdn.hackclub.com/01a2b4a5-ccc1-75a7-acf7-22b6a2d82129/spimcu2.png)

### Add an I²S audio DAC

The example uses a PCM5100 DAC. Its I²S signals are bit clock (BCK), word select (LRCK or WS), and serial data (DATA). These connect to the microcontroller's supported I²S pins. Follow the datasheet or breakout-board documentation for supply, ground, analog output, and any configuration pins; the diagram shows one wiring example.

![Example PCM5100 I²S signals connected to the microcontroller](https://cdn.hackclub.com/01a2b4a5-d3ff-70cf-a83c-b7b36342178b/dacmcu.png)

## Make the schematic readable

A schematic is a communication tool as well as a wiring plan. Group related parts in boxes, use net labels instead of long crossing wires, and add notes where a connection or jumper needs explanation. Place four `Mechanical:MountingHole` symbols for the case screws. Run **Inspect → Electrical Rules Checker**. Trace each highlighted row and column to make sure it reaches exactly two keys and that no row is shorted to a column.

![Example schematic areas grouped with bounding boxes](https://cdn.hackclub.com/01a2b4a5-dc2b-79bc-8678-3fa55e161d40/boundingboxes.png)

![Net labels used instead of long wires](https://cdn.hackclub.com/01a2b4a5-e3da-77b8-b90b-7b817f71c357/labels.png)

![Explanatory text added to a schematic](https://cdn.hackclub.com/01a2b4a5-ec2c-7329-aca6-fe925591e4e7/helpfultext.png)

![Example connector labels changed to describe the attached modules](https://cdn.hackclub.com/01a2b4a5-f490-74c8-aa0f-91822bb36fb1/renamedjumpers.png)

![Mounting-hole symbols placed in the example schematic](https://cdn.hackclub.com/01a2b4a5-fbf6-722d-93ea-e2c8fa65e141/mountingholes.png)

## Assign footprints

A schematic symbol describes an electrical part; a footprint describes the pads that will be manufactured on the PCB. Assign a footprint to every component before layout. Search the KiCad libraries, inspect the 3D preview, and compare the dimensions and pin spacing with the manufacturer's datasheet. The names below are search examples from the original guide, not universal part numbers:

- 2.54 mm pin headers for module connectors
- A Pico-compatible through-hole footprint for the microcontroller
- MX switch footprints for keyboard switches
- An EC11 encoder footprint that matches the exact shaft and mounting style
- Mounting holes sized for the screws used in the enclosure

In **Tools → Assign Footprints**, try `Module:RaspberryPi_Pico_Common_THT` for the sockets and `Button_Switch_Keyboard:SW_Cherry_MX_1.00u_PCB` for PCB-mount switches. For DO-35 diodes check `Diode_THT:D_DO-35_SOD27_P7.62mm_Horizontal`. Choose non-plated mounting holes to suit your screws. Confirm the pitch and pad numbers for your actual parts. In particular, check that diode pad 1 is the cathode.

![KiCad footprint assignment tool](https://cdn.hackclub.com/01a2b4a6-05a3-7534-9beb-c95bb2043c29/assignfootprints.png)

![Example Pico-compatible board footprint](https://cdn.hackclub.com/01a2b4a6-0d48-7f62-890e-95055e62e4e1/orphpicofootprint.png)

![Example encoder footprint](https://cdn.hackclub.com/01a2b4a6-16b9-7673-b9f1-f38e7f922b43/encoderfootprint.png)

![Example connector footprint](https://cdn.hackclub.com/01a2b4a6-1e0a-7b22-bb5f-3cb36110045c/jumperfootprint.png)

![Example keyboard switch footprint](https://cdn.hackclub.com/01a2b4a6-2760-719a-99b2-f2048048e371/keyswitchfootprint.png)

![Example mounting-hole footprints](https://cdn.hackclub.com/01a2b4a6-30e7-7e92-a1b2-36127bc96c3e/mountingholefootprints.png)

## Lay out the PCB

1. Open the PCB Editor and press **F8** to update from the schematic. Place the switches in a square with the centers 19.05 mm apart for standard 1u MX keycaps. Check this spacing against your own caps.
2. Put the Pico sockets to one side. Leave room at the board edge to plug in the USB cable and access BOOTSEL. Place one diode beside each switch, outside its plastic housing and locating holes. Mark the banded ends on the silkscreen.
3. Place a mounting hole near each corner. Leave space for the screw heads and draw one closed **Edge.Cuts** outline around the board.
4. Press **X** to route the two rows on the front, the two columns on the back and each short switch-to-diode link. You can swap layers at plated through-hole pads. Set widths and clearances to your fabricator's limits.
5. Run **Inspect → Design Rules Checker**, fix errors and confirm zero unconnected items. Print a 1:1 copy of the layout on paper and hold your parts against it. Make sure the keys move freely and the cable reaches the port.

![KiCad command to update the PCB from its schematic](https://cdn.hackclub.com/01a2b4a6-3a2f-7365-9165-8493589822a2/updatepcbfromsch.png)

![Component placement from the example MIDI controller board](https://cdn.hackclub.com/01a2b4a6-416c-7e23-8c6c-2fdcd6b0efb3/componentplacement.png)

![Example PCB traces routed between components](https://cdn.hackclub.com/01a2b4a6-480d-7243-bef8-b460cced083b/routing.png)

The silkscreen is useful for pin labels, connector names, and orientation marks. It can also carry decoration, as long as that does not make important labels hard to read.

![KiCad image conversion tool used to add artwork to a silkscreen](https://cdn.hackclub.com/01a2b4a6-4e6f-7881-afaa-2d61afe0eaa8/imageconverter.png)

## Make the board and case

In **File → Plot**, export the two copper layers, both masks, your silkscreen and the board outline as Gerbers. Generate Excellon drills in the same folder. Check the hole alignment in Gerber Viewer, then zip those files for your PCB maker.

For a simple open case, use your paper outline as a template on a sheet of insulating plastic. Mark the mounting holes, check the print scale against your board, and drill matching holes with the sheet clamped and eye protection on. Use standoffs tall enough to clear every solder joint. Check the fit before soldering.

1. With USB unplugged, solder the diodes first. Match each band to the cathode mark. Trim the leads.
2. Fit the two Pico sockets straight and parallel. Tack one end of each, check alignment, then solder the other pins. Solder the four switches flat against the PCB and add the keycaps.
3. Inspect for solder bridges. Use continuity mode to check each switch closes only when pressed, and diode mode to check each diode conducts in one direction. Fit the Pico with USB facing the opening, then secure the PCB to the standoffs.

## Make the keys send MIDI

Hold BOOTSEL while plugging in the Pico. Release it when `RPI-RP2` appears. Copy the [Pico CircuitPython UF2](https://circuitpython.org/board/raspberry_pi_pico/) onto that drive and wait for `CIRCUITPY`. Unzip the [Adafruit library bundle](https://circuitpython.org/libraries) for your CircuitPython major version and copy its `lib/adafruit_midi` directory into `CIRCUITPY/lib/`.

Save this as `code.py` on `CIRCUITPY`. The scanner numbers keys across each row, starting at zero. The diode bands face the columns, so `columns_to_anodes` is false.

~~~python
import board
import keypad
import usb_midi
import adafruit_midi
from adafruit_midi.note_on import NoteOn
from adafruit_midi.note_off import NoteOff

matrix = keypad.KeyMatrix(
    row_pins=(board.GP0, board.GP1),
    column_pins=(board.GP2, board.GP3),
    columns_to_anodes=False,
)
midi = adafruit_midi.MIDI(midi_out=usb_midi.ports[1], out_channel=0)
notes = (60, 62, 64, 67)

while True:
    event = matrix.events.get()
    if event is not None:
        note = notes[event.key_number]
        midi.send(NoteOn(note, 100) if event.pressed else NoteOff(note, 0))
~~~

Open a MIDI monitor or a software synth and select the Pico as MIDI input on channel 1. Press and release each key. You should get four different note numbers, each with a matching note-off. Hold two keys and release just one. The other should keep playing. If one key is silent, check its diode orientation. If two fail, trace their shared row or column.

## Optional module tests

Each snippet below is a separate `code.py` experiment. Back up the working keyboard file first. Some examples reuse the keyboard pins, so disconnect the matrix or choose free pins for those experiments.

### Read an encoder

Connect A and B to two supported digital pins. The encoder library reports a changing position:

~~~python
import board
import rotaryio

encoder = rotaryio.IncrementalEncoder(board.GP6, board.GP7)
previous = encoder.position

while True:
    position = encoder.position
    if position != previous:
        print("Encoder position:", position)
        previous = position
~~~

You can use the position to change an instrument setting, such as volume or octave. The encoder's push switch still needs to be read as a separate matrix key or digital input.

### Draw on the TFT

Install the display driver that matches your module. The example uses the ST7735R driver and a four-wire SPI connection:

~~~python
import board
import busio
import displayio
from fourwire import FourWire
from adafruit_st7735r import ST7735R

displayio.release_displays()
spi = busio.SPI(clock=board.GP10, MOSI=board.GP11)
display_bus = FourWire(
    spi,
    command=board.GP8,
    chip_select=board.GP9,
    reset=board.GP12,
)
display = ST7735R(display_bus, width=128, height=160, rotation=90)

root = displayio.Group()
display.root_group = root
bitmap = displayio.Bitmap(display.width, display.height, 1)
palette = displayio.Palette(1)
palette[0] = 0x00FF00
root.append(displayio.TileGrid(bitmap, pixel_shader=palette))
~~~

This draws a green background. A label can be added with the CircuitPython display-text library. The screen's orientation, dimensions, and pin mapping depend on the exact module.

### Play audio through I²S

The CircuitPython board port must support audiobusio.I2SOut; check its documentation before choosing a board. This short example plays a WAV file through the DAC:

~~~python
import audiobusio
import audiocore
import board

dac = audiobusio.I2SOut(
    bit_clock=board.GP0,
    word_select=board.GP1,
    data=board.GP2,
)

wav_file = open("sound.wav", "rb")
wav = audiocore.WaveFile(wav_file)
dac.play(wav)
while dac.playing:
    pass
wav_file.close()
~~~

### Further reading

Consult the current [CircuitPython USB MIDI](https://docs.circuitpython.org/en/latest/shared-bindings/usb_midi/index.html), [keypad](https://docs.circuitpython.org/en/latest/shared-bindings/keypad/index.html), [rotaryio](https://docs.circuitpython.org/en/latest/shared-bindings/rotaryio/index.html), [displayio](https://docs.circuitpython.org/en/latest/shared-bindings/displayio/index.html), and [Adafruit MIDI](https://docs.circuitpython.org/projects/midi/en/latest/) documentation.

Once you're done testing extras, restore your keyboard's `code.py` and repeat the press-and-release test.

---

Adapted from [Mini MIDI Magic's hardware guide](https://github.com/hackclub/mini-midi-magic/blob/main/GUIDE.md), by Nimit Vijayvargee and Aarav J. The source screenshots and schematic illustrations remain linked from the original [guide assets](https://github.com/hackclub/mini-midi-magic/tree/main/assets/guide). Copyright (c) 2025 Hack Club. Used under the MIT License.

~~~text
MIT License

Copyright (c) 2025 Hack Club

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
~~~
