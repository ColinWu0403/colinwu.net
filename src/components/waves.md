# ASCII Waves

Animated audio-style waves made of text characters. Clicking the page distorts them. There are two components:

- **`AsciiWaves`**: several waves as a full-screen background. Used in `Home.vue`, `Blog.vue` and `About.vue`, fading behind the content
- **`AsciiWave`**: one wave that stays inside a box. Used for each row in `Campuses.vue`

| File                            | What's in it                                                     |
| ------------------------------- | ---------------------------------------------------------------- |
| `src/constants/waves.js`        | Every number and color you might tune, shared by both components |
| `src/utils/useAsciiCanvas.js`   | The drawing, animation and click code, shared by both            |
| `src/components/AsciiWaves.vue` | Spreads the waves over the screen on a shared curve              |
| `src/components/AsciiWave.vue`  | Fits one wave to its box                                         |

Values shown here are the ones in the code when this was written. If they differ, trust the code.

**Contents**

1. [Quick lookup](#1-quick-lookup)
2. [How it works](#2-how-it-works)
3. [The six waves](#3-the-six-waves)
4. [Using it on a page](#4-using-it-on-a-page)
5. [Order, and which waves show](#5-order-and-which-waves-show)
6. [Brightness](#6-brightness)
7. [Colors and characters](#7-colors-and-characters)
8. [Size and speed of each wave](#8-size-and-speed-of-each-wave)
9. [The shared curve and spacing](#9-the-shared-curve-and-spacing)
10. [Click distortion](#10-click-distortion)
11. [Adding or removing a wave](#11-adding-or-removing-a-wave)
12. [Built-in behavior](#12-built-in-behavior)
13. [References](#13-references)

---

## 1. Quick lookup

Unless noted, everything is in `src/constants/waves.js`. Changes to `TRACES`, `INKS`, `SIGNALS` and `RIPPLE` affect both components. `FLOW` and `amp` only affect the background.

| I want to...                             | Change                                           |
| ---------------------------------------- | ------------------------------------------------ |
| Reorder the waves                        | Order of the entries in `TRACES`                 |
| Choose which waves a page shows          | `:waves="[...]"` on that page                    |
| Make one wave brighter or dimmer         | `level` in `TRACES`                              |
| Change how visible waves are behind text | `--quiet` in `src/index.css`                     |
| Change a color                           | `INKS`                                           |
| Make a wave taller                       | `amp` in `TRACES`                                |
| Squeeze a wave tighter                   | Lower `length` in `TRACES`                       |
| Make one wave move faster                | `speed` in `TRACES`                              |
| Reverse a wave                           | Flip the sign of its `speed`                     |
| Speed up or slow down everything         | `:speed` on the page                             |
| Make waves overlap more or less          | `lag` in `FLOW`                                  |
| Make the big curves steeper or flatter   | `sway` in `FLOW`                                 |
| Make clicks stronger or weaker           | `intensity` in `RIPPLE`                          |
| Get finer or chunkier text               | `:font-size` on the page                         |
| Change the wave in a campus row          | `wave` and `size` in `src/constants/campuses.js` |

---

## 2. How it works

The screen is a grid of small character cells drawn on a `<canvas>`. About 30 times a second, each wave decides which cells it covers and how bright each one is. Brighter cells get denser characters, going from `.` up to `@`.

Each wave is two things added together:

1. **A slow curve** that all the waves share. This is the big, gentle bend. It is set in `FLOW`.
2. **A fast signal** riding on that curve, such as a heartbeat. This is what makes each wave different. It is set in `TRACES`.

```
fast signal:   _/\__/\__/\_        slow curve:   __....----''''----....__

together: the small spikes follow the big bend
```

A single wave in a box (`AsciiWave`) skips the slow curve and rides on a straight line instead.

Four words used throughout:

| Word       | Meaning                                                       |
| ---------- | ------------------------------------------------------------- |
| **Trace**  | One wave on screen (an entry in `TRACES`)                     |
| **Signal** | The math that gives a trace its shape (an entry in `SIGNALS`) |
| **Ink**    | The color of a trace (an entry in `INKS`)                     |
| **Ripple** | The distortion spreading out from one click                   |

---

## 3. The six waves

Listed top to bottom, as they appear on screen. The name is what you use in code.

| Name        | Looks like                           | Based on                         | Dark mode  | Light mode |
| ----------- | ------------------------------------ | -------------------------------- | ---------- | ---------- |
| `tone`      | Smooth, fast wave                    | Sine wave on an oscilloscope     | Light blue | Light blue |
| `dots`      | Cloud of `o O 0 @`                   | Stereometer                      | Orange     | Orange     |
| `clip`      | Bars mirrored above and below a line | Audio clip in a DAW              | Violet     | Violet     |
| `heartbeat` | Flat line with tall spikes           | ECG / heart monitor              | Red        | Red        |
| `spectrum`  | Bouncing bars                        | Spectrum analyzer                | Lime       | Lime       |
| `saw`       | Slanted ramps with sharp drops       | Sawtooth wave on an oscilloscope | Blue       | Blue       |

None of them play or listen to real audio. They are math that imitates how audio looks.

### `tone`: sine wave

The simplest sound there is: one pure pitch.
Reference: [Sine wave](https://en.wikipedia.org/wiki/Sine_wave), drawn like an [oscilloscope](https://en.wikipedia.org/wiki/Oscilloscope)

### `dots`: stereometer

A stereometer plots the left and right audio channels against each other as dots. A tight cluster means narrow, mono-like sound, and a wide cloud means wide stereo. Here the dots stream along the curve, bunching up when quiet and spreading out when loud.
Reference: the Stereometer in [MiniMeters](https://minimeters.app/), also called a [goniometer](<https://en.wikipedia.org/wiki/Goniometer_(audio)>)

### `clip`: audio clip

What a drum loop looks like in a DAW: a loud hit that fades, then a softer off-beat hit. It is mirrored around the center line.
Reference: [Waveform](https://en.wikipedia.org/wiki/Waveform), and the Waveform module in [MiniMeters](https://minimeters.app/)

### `heartbeat`: ECG

One beat is five bumps in a row, named P, Q, R, S and T. R is the tall spike. The position of each bump comes from ECGSYN, a published model for generating artificial ECGs. The heights and widths were adjusted by eye, so it is not medically accurate.
Reference: [Electrocardiography](https://en.wikipedia.org/wiki/Electrocardiography) and [ECGSYN](https://physionet.org/content/ecgsyn/1.0.0/)

The bumps are in `HEARTBEAT`, written as `[position, height, width]`. For a taller spike, raise the `1` in `[0, 1, 7]`. A negative height dips below the line.

### `spectrum`: spectrum analyzer

A spectrum analyzer shows how loud each pitch range is, usually with bass on the left and treble on the right. Here each bar bounces at its own rate.
Reference: [Spectrum analyzer](https://en.wikipedia.org/wiki/Spectrum_analyzer), and the Color Bars mode in [MiniMeters](https://minimeters.app/)

### `saw`: sawtooth wave

A classic, buzzy synth sound. It climbs steadily, then drops straight down.
Reference: [Sawtooth wave](https://en.wikipedia.org/wiki/Sawtooth_wave)

---

## 4. Using it on a page

```vue
<div class="relative">
  <AsciiWaves />
  <div class="relative z-10">
    <!-- page content goes here -->
  </div>
</div>
```

The content **must** be inside a `relative z-10` wrapper, or the waves will be drawn over it.

Three optional settings:

| Setting      | Default | What it does                                                                      |
| ------------ | ------- | --------------------------------------------------------------------------------- |
| `:waves`     | all six | Which waves to show, by name                                                      |
| `:font-size` | `10`    | Character size in px. Smaller gives finer detail but is more work for the browser |
| `:speed`     | `1`     | Speed of everything, including click ripples. `0.5` is half speed, `2` is double  |

Example:

```vue
<AsciiWaves :waves="['tone', 'heartbeat']" :font-size="12" :speed="0.8" />
```

### One wave inside a box: `AsciiWave`

It fills its parent and never draws outside it. The parent must be `relative`, and content on top needs `relative` too.

```vue
<div class="relative">
  <AsciiWave wave="heartbeat" :size="0.5" />
  <div class="relative">
    <!-- content goes here -->
  </div>
</div>
```

| Setting      | Default        | What it does                                                  |
| ------------ | -------------- | ------------------------------------------------------------- |
| `wave`       | required       | Which wave, by name                                           |
| `:size`      | `0.8`          | Height. `0` is flat and `1` fills the box                     |
| `:level`     | `0.6`          | Brightness, multiplied by the wave's own `level`              |
| `:color`     | the wave's own | `{ dark: "#...", light: "#..." }`                             |
| `:font-size` | `8`            | Character size in px. The wave's length shrinks along with it |
| `:speed`     | `1`            | Speed of everything                                           |

Each `AsciiWave` is its own small canvas and pauses while scrolled off screen.

### The campus tier rows

Each tier in `src/constants/campuses.js` picks its wave with `wave` and its height with `size`. The color comes from the tier's own `color`, not from `INKS`.

| Tier | `wave`      | `size` |
| ---- | ----------- | ------ |
| S    | `spectrum`  | `0.85` |
| A    | `saw`       | `0.7`  |
| B    | `tone`      | `0.6`  |
| C    | `clip`      | `0.5`  |
| D    | `dots`      | `0.4`  |
| F    | `heartbeat` | `0.35` |

"Want to visit" isn't one of these waves. It is a line of text (`pattern`) that slides across using CSS.

To dim or brighten every row at once, add `:level` to `<AsciiWave>` in `src/views/Campuses.vue`.

---

## 5. Order, and which waves show

**To reorder:** move the entries in `TRACES`. The first one is at the top of the screen and the last is at the bottom. This applies to every page.

**To choose waves for one page:** list their names in `:waves`.

```vue
<AsciiWaves :waves="['tone', 'dots', 'spectrum', 'heartbeat']" />
```

Two things to know:

- **The order inside `:waves` does nothing.** It only picks which waves appear. The order always comes from `TRACES`.
- **Spacing is automatic.** Fewer waves means more room between them.

---

## 6. Brightness

There are three separate controls.

### One wave: `level` in `TRACES`

From `0` (invisible) to `1` (brightest). Lower values also use lighter characters, so the wave looks further away.

Where two waves cross, the **brighter** one shows on top.

### Behind the page content: `.quiet-center` in `src/index.css`

The waves are full strength at the screen edges and fade to faint behind the content.

```
| bright |  fading  |      faint (content)      |  fading  | bright |
```

Add the class to turn it on. `--column` is half the width of the page's content, so the fade lines up with it:

```vue
<AsciiWaves class="quiet-center" />
<!-- Home: max-w-6xl, the default -->
<AsciiWaves class="quiet-center" style="--column: 24rem" />
<!-- About: max-w-3xl -->
<AsciiWaves class="quiet-center" style="--column: 28rem" />
<!-- Blog: max-w-4xl -->
```

| Value            | Now                  | What it does                                                                                  |
| ---------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| `--column`       | `36rem`              | Half the content width. Set it per page, as above                                             |
| `--quiet`        | `0.15`               | Strength behind the content. `0` hides the waves there, `1` removes the fade                  |
| `--bright-until` | `10rem` past content | Where full brightness ends. A **smaller** number brings the bright part closer to the content |
| `--quiet-from`   | `1rem` past content  | Where the faint area begins. Keep it smaller than `--bright-until`                            |

`--quiet`, `--bright-until` and `--quiet-from` affect every page. The `1.5rem` in `--quiet-from` is the bright sliver at each edge on small screens.

Waves show behind plain text and the see-through cards on the blog page. Boxes such as the profile banner and project cards have solid backgrounds that cover them.

### Around the cursor: `.spotlight` in `src/index.css`

On the blog page, hovering a post lights up the waves near the cursor. Change the strength with the `0.6` next to `--light` in `Blog.vue`, and the width with the `16rem` in `index.css`.

### Behind the navbar and footer: `fade` in `AsciiWaves.vue`

The waves dim near the top and bottom of the screen so the links stay readable. They are at 10% strength closest to the edge and full strength about 130px in. You probably won't need to change this.

---

## 7. Colors and characters

### Colors: `INKS`

Each wave has one color per theme:

```js
tone: { dark: "#4cc9f0", light: "#4cc9f0" },
```

Most colors come from `tailwind.config.js`. The orange `dots` and lime `spectrum` colors are custom.

### Characters: `RAMP`

```js
const RAMP = ".:-=+*#%@"; // faintest to brightest
```

A wave can have its own characters by adding `ramp` to its ink, like `dots` does:

```js
dots: { dark: "#FF8A3D", light: "#F26A00", ramp: "..::ooO0@" },
```

A custom `ramp` must have **the same number of characters as `RAMP`** (currently 9). Repeat characters to fill it, as above.

---

## 8. Size and speed of each wave

Each entry in `TRACES` looks like this:

```js
{
  signal: "heartbeat",
  style: "line",
  length: 230,
  speed: -60,
  amp: 0.1,
  level: 1,
  steady: true,
  rest: 0.4,
},
```

| Setting  | What it does                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `signal` | Which wave it is. Must match a name in `INKS`, and in `SIGNALS` (except `dots`)                                          |
| `style`  | How it is drawn (see below)                                                                                              |
| `length` | Width of one repeat, in px. **Smaller is tighter and busier.** Not used by `dots`                                        |
| `speed`  | Movement in px per second. Positive goes right, negative goes left                                                       |
| `amp`    | Height, as a fraction of the screen. `0.1` reaches up to 10% of the screen height from the curve                         |
| `level`  | Brightness, `0` to `1` (see [Brightness](#6-brightness))                                                                 |
| `rest`   | Only for `AsciiWave`: how far below the middle the wave sits, `0` to `1`, so waves that mostly go up still look centered |
| `steady` | `true` keeps the wave the same height all the time. Without it, the wave swells up and quiets down                       |

The four styles:

| `style` | Draws                               | Used by                    |
| ------- | ----------------------------------- | -------------------------- |
| `line`  | A single line with a faint fill     | `tone`, `heartbeat`, `saw` |
| `clip`  | Solid bars mirrored above and below | `clip`                     |
| `bars`  | Separate bars rising from the curve | `spectrum`                 |
| `dots`  | A loose cloud of dots               | `dots`                     |

Keep the `spectrum` length at `18`. That makes each bar exactly two characters wide with a one-character gap at the default font size. If you change `:font-size`, use about `1.8 × font size`. `AsciiWave` works this out by itself.

---

## 9. The shared curve and spacing

All waves follow the same slow curve, set in `FLOW`. Each one is slightly behind the wave above it, so they bend together like ribbons instead of crashing into each other.

| Setting | Now     | What it does                                                                                              |
| ------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `sway`  | `0.1`   | How far the curve swings up and down, as a fraction of the screen height. `0` gives straight rows         |
| `bend`  | `0.9`   | How wide one bend is. `1` is the full screen width. Lower gives more bends                                |
| `drift` | `0.022` | How fast the curve moves, in cycles per second. At `0.022`, one cycle takes about 45 seconds              |
| `lag`   | `0.7`   | How far each wave trails the one above. `0` moves them in perfect parallel. **Higher gives more overlap** |

If the waves feel too crowded, lower `lag` first, then `sway`, then the `amp` of the tallest waves.

---

## 10. Click distortion

Clicking empty space sends a distortion outward from the cursor. Each click uses the next effect in this list, then starts over:

| Order | Effect           | What it does to the wave                                   | In real audio                                                                                       |
| ----- | ---------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1     | **Wavefolder**   | Peaks that go too high fold back down, making extra spikes | [Adds complex, metallic overtones](https://splice.com/blog/what-is-waveshaping/)                    |
| 2     | **Bitcrusher**   | Smooth shapes turn into blocky steps                       | [Lowers the sample rate and resolution](https://en.wikipedia.org/wiki/Bitcrusher) for a lo-fi sound |
| 3     | **Hard clipper** | Peaks are chopped off flat                                 | [Clipping](<https://en.wikipedia.org/wiki/Clipping_(audio)>), like an overloaded amp                |

Overlapping clicks stack, like chaining effects in a DAW. On the campus page, one click spreads through all the rows.

### How a click spreads: `RIPPLE`

| Setting     | Now    | What it does                                                           |
| ----------- | ------ | ---------------------------------------------------------------------- |
| `intensity` | `0.8`  | Overall strength. `0` is off and `1` is heavy. **Start with this one** |
| `speed`     | `520`  | How fast it spreads, in px per second                                  |
| `attack`    | `0.18` | Seconds to ease in. Lower feels snappier                               |
| `decay`     | `1.1`  | How long it lingers, in seconds. Higher lasts longer                   |
| `reach`     | `420`  | How far it travels, in px. Higher stays strong further from the cursor |
| `life`      | `5`    | Seconds until a click is removed. Raise it if you raise `decay` a lot  |

`MAX_RIPPLES` (`6`) is how many clicks can be active at once. The oldest is dropped first.

### The effects themselves: `EFFECTS`

To make one effect stronger without changing the others, change the number multiplied by `amount`: `2` in the wavefolder and `3` in the hard clipper. For the bitcrusher, the `4` in `distortionAt()` (in `useAsciiCanvas.js`) sets how wide the steps get.

If you reorder `EFFECTS`, update `CRUSH` to the bitcrusher's new position, counting from 0.

---

## 11. Adding or removing a wave

**To remove one from a page,** leave it out of `:waves`.

**To remove one everywhere,** delete its entry from `TRACES`. First make sure no `<AsciiWave>` or tier in `campuses.js` still uses it, or that page will break.

**To add one,** use the same name in three places:

1. **`SIGNALS`**: its shape. `u` is the position along the wave and goes up by 1 every repeat. Return a value from about `-1` (bottom) to `1` (top).
2. **`INKS`**: its colors.
3. **`TRACES`**: its position, size and speed.

Example, a square wave:

```js
// in SIGNALS
square: (u) => (fract(u) < 0.5 ? 1 : -1),

// in INKS
square: { dark: "#45F414", light: "#2d9e0d" },

// in TRACES
{ signal: "square", style: "line", length: 70, speed: 25, amp: 0.05, level: 0.8 },
```

If a page uses `:waves`, add the new name there too. It also works in `<AsciiWave wave="square" />` right away.

---

## 12. Built-in behavior

- **Reduced motion:** visitors with this turned on in their system settings see a still image, and clicks do nothing.
- **Clicks that don't count:** links, buttons, form fields, drags and scrolls.
- **Off screen:** drawing stops until the wave is visible again.
- **Theme:** colors switch with the light/dark toggle.
- **Frame rate:** capped at about 30 frames per second (`FRAME_MS`). That suits the ASCII look and saves battery.
- **Hidden from screen readers:** it is purely decorative.

### Troubleshooting

| Problem                              | Likely cause                                                     |
| ------------------------------------ | ---------------------------------------------------------------- |
| Waves are drawn over the content     | The content isn't in a `relative z-10` wrapper                   |
| Waves show through a box             | The box is see-through (like `bg-white/5`) or has no background  |
| Waves don't move                     | Reduced motion is on in your system settings                     |
| Nothing shows at all                 | The names in `:waves` don't match the `signal` names in `TRACES` |
| A page with `AsciiWave` breaks       | Its `wave` name isn't in `TRACES`                                |
| `AsciiWave` shows in the wrong place | Its parent isn't `relative`                                      |
| Reordering `:waves` does nothing     | Expected. Reorder `TRACES` instead                               |
| Animation is slow                    | Raise `:font-size` or show fewer waves                           |

---

## 13. References

**Inspiration**

- [MiniMeters](https://minimeters.app/): the audio meters that the dots, bars and clip are based on

**Waves**

- [Sine wave](https://en.wikipedia.org/wiki/Sine_wave)
- [Sawtooth wave](https://en.wikipedia.org/wiki/Sawtooth_wave)
- [Waveform](https://en.wikipedia.org/wiki/Waveform)
- [Oscilloscope](https://en.wikipedia.org/wiki/Oscilloscope)
- [Spectrum analyzer](https://en.wikipedia.org/wiki/Spectrum_analyzer)
- [Goniometer (stereometer)](<https://en.wikipedia.org/wiki/Goniometer_(audio)>)
- [Electrocardiography](https://en.wikipedia.org/wiki/Electrocardiography)
- [ECGSYN](https://physionet.org/content/ecgsyn/1.0.0/): the heartbeat model

**Distortion**

- [What is waveshaping?](https://splice.com/blog/what-is-waveshaping/) (Splice): wavefolding and clipping
- [New Harmonics](https://www.soundonsound.com/techniques/new-harmonics) (Sound On Sound): how clipping changes a sound
- [Waveshaper](https://en.wikipedia.org/wiki/Waveshaper)
- [Bitcrusher](https://en.wikipedia.org/wiki/Bitcrusher)
- [Clipping](<https://en.wikipedia.org/wiki/Clipping_(audio)>)
