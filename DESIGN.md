---
# DESIGN.md "alpha" format; validate with: npx @google/design.md@0.5.0 lint DESIGN.md
version: alpha
name: Meeting Waiting Room
description: Dark, high-contrast waiting screen, made to be shared in a video call.
# The colors are the ones of the default theme. "Themes", below, has the others.
colors:
  background: "#2A2E34"
  on-background: "#FFFFFF"
  scrim: "#0000004D"
  overlay: "#00000080"
  primary: "#CACBCC"
  primary-hover: "#FFFFFF"
  primary-disabled: "#8E9196"
  on-primary: "#000000"
  secondary: "#3F434C"
  secondary-hover: "#2A2E34"
  on-secondary: "#FFFFFF"
  secondary-container: "#F1F2F3"
  secondary-container-hover: "#D6D9DB"
  on-secondary-container: "#404040"
  surface: "#FFFFFF"
  on-surface: "#000000"
  on-surface-variant: "#404040"
  outline: "#8E9196"
  error: "#CC0033"
  focus: "#FFFFFF"
  focus-on-surface: "#3F434C"
typography:
  display:
    fontFamily: Bungee, sans-serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1.2
  subtitle:
    fontFamily: Iceland, sans-serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1
  timer:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1
    fontFeature: '"tnum"'
  headline:
    fontFamily: Iceland, sans-serif
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1
  label:
    fontFamily: Iceland, sans-serif
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.3
  body-strong:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.3
  sm:
    display:
      fontFamily: Bungee, sans-serif
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1.2
    subtitle:
      fontFamily: Iceland, sans-serif
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1
    timer:
      fontFamily: Avenir, Helvetica, Arial, sans-serif
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1
      fontFeature: '"tnum"'
    headline:
      fontFamily: Iceland, sans-serif
      fontSize: 40px
      fontWeight: 400
      lineHeight: 1
    label:
      fontFamily: Iceland, sans-serif
      fontSize: 20px
      fontWeight: 400
      lineHeight: 1
spacing:
  xs: 5px
  sm: 10px
  md: 15px
  lg: 25px
  xl: 50px
  2xl: 75px
  stroke: 2px
  icon: 24px
  control-height: 44px
  button-width: 150px
  tour-max-width: 400px
  page-min-height: 500px
rounded:
  sm: 3px
  md: 5px
  lg: 8px
  full: 9999px
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: linear
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: linear
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    typography: "{typography.body}"
  page-scrim:
    backgroundColor: "{colors.scrim}"
  title:
    textColor: "{colors.on-background}"
    typography: "{typography.display}"
  title-divider:
    backgroundColor: "{colors.on-background}"
    height: "{spacing.stroke}"
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "{spacing.control-height}"
    width: "{spacing.button-width}"
  button-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  button-disabled:
    backgroundColor: "{colors.primary-disabled}"
    textColor: "{colors.on-primary}"
  button-secondary:
    textColor: "{colors.on-background}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "{spacing.control-height}"
    width: "{spacing.button-width}"
  button-secondary-border:
    backgroundColor: "{colors.on-background}"
    width: "{spacing.stroke}"
  button-secondary-hover:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
  focus-ring:
    backgroundColor: "{colors.focus}"
    width: "{spacing.stroke}"
  focus-ring-on-surface:
    backgroundColor: "{colors.focus-on-surface}"
    width: "{spacing.stroke}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: "{spacing.control-height}"
    padding: "{spacing.sm}"
  field-icon:
    textColor: "{colors.on-surface-variant}"
    size: "{spacing.icon}"
  field-error-border:
    backgroundColor: "{colors.error}"
    width: "{spacing.stroke}"
  menu-item:
    textColor: "{colors.on-background}"
    size: "{spacing.control-height}"
  tooltip:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs} {spacing.sm}"
  volume-rail:
    backgroundColor: "{colors.outline}"
    rounded: "{rounded.full}"
    width: "{spacing.xl}"
  volume-fill:
    backgroundColor: "{colors.on-background}"
    rounded: "{rounded.full}"
  timer:
    textColor: "{colors.on-background}"
    typography: "{typography.timer}"
    height: "{spacing.2xl}"
  player-handle:
    textColor: "{colors.on-background}"
    size: "{spacing.control-height}"
  tour-overlay:
    backgroundColor: "{colors.overlay}"
  tour:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    width: "{spacing.tour-max-width}"
  tour-button:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.sm}"
  tour-button-hover:
    backgroundColor: "{colors.secondary-hover}"
    textColor: "{colors.on-secondary}"
  tour-button-secondary:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
  tour-button-secondary-hover:
    backgroundColor: "{colors.secondary-container-hover}"
    textColor: "{colors.on-secondary-container}"
---

# Meeting Waiting Room

The tokens above are the official values; the text explains when and why to use them. `src/tokens.css` has
them as CSS variables, which the components use instead of loose values: `colors.primary` is
`--color-primary`, `typography.label` is `--font-label` (a whole `font`, with the `sm` group already
applied), and `spacing`, `rounded` and `motion` keep their names. A unit test fails when the two files
differ. The main sections from Overview to Do's and Don'ts are the format's.

## Overview

The app fills the presenter's screen while the meeting has not started. Whoever reads it is on the other
side of a video call: they see a thumbnail, from a distance, in compressed video. Therefore:

- **Personality:** welcoming, calm and direct, with a touch of signboard lettering in the title.
- **Hierarchy:** title, subtitle and timer are the content. The rest is controls and stays discreet.
- **Appearance:** monochromatic. Large white text on a dark background, with no accent color. A
  [theme](#themes) changes the hue of the background and buttons, not this rule.
- **Reading from a distance:** what the audience needs to read uses `display`, `subtitle` or `timer`.
  Nothing smaller than that may carry information essential to the audience.

**App icon:** hourglass inside a circular arrow (`public/favicon*`, `android-chrome-*`,
`apple-touch-icon.png`). It represents the product in the browser tab and when installed; it does not
appear inside the screen. The stroke is black on transparent and disappears on dark tabs: the next version
needs a light base. On the screen, the brand is the title flanked by a microphone and headphones.

**Background image:** `src/assets/background-dark.avif`, a dark diagonal weave with light in the top right
corner. It uses `cover`, always with the `scrim` above it and `background` below it. Portrait windows use
`background-dark-portrait.avif`, its left half, the only part they show. Both were made with
`avifenc -q 65 -s 0 -y 444` from the JPEG of v1.4.0; lower qualities create pixels lighter than the
original. New backgrounds must be dark, low in detail and pass the same contrast measurement.

## Colors

- **`background`**: average color of the background image. It covers a loading failure, which would
  leave white text on white, shows when the page is pulled beyond its end, and
  colors the bar of the installed app. The manifest has the one of the default theme, for the bar and the
  screen that the system shows before the page: it is a fixed file, which cannot know the saved theme.
- **`scrim`**: 30% black between the image and the text.
- **`on-background`**: all text, icons and dividers over the background.
- **`primary`** and variations: configuration buttons. `#CACBCC` is opaque, so its
  contrast does not depend on the background.
- **`secondary`** and **`secondary-container`**: main and secondary buttons of the tour and of the dialog. `secondary` is also the background of the tooltip
  and the hover of the secondary button of the configuration.
- **`surface`**, **`on-surface`**, **`on-surface-variant`**: fields, tour balloon and dialog.
- **`outline`**: volume rail and hover of the editable texts. **`error`**: border of an invalid field, only over `surface`.
- **`overlay`**: darkens the screen during the tour and behind the dialog.
- **`focus`** over the dark background and **`focus-on-surface`** over light surfaces.

### Themes

The user chooses one in the settings, where it is saved with the rest. The front matter has the colors of
the default, Weave. Each of the others is a block of `src/tokens.css` that changes only `background`,
`primary`, `secondary`, `secondary-hover`, `focus-on-surface` and the background image (`--backdrop`), and
has its identifier in `src/themes.ts` and its name in `src/messages.ts`. What it does not change stays as in Weave.

| Theme | Background | White text at the lightest point | Button there (graphical) |
|---|---|---|---|
| Weave (default) | the image above, with `scrim` | 7.26 | 4.47 |
| Ocean | blue gradient, `#0A2033` to `#184567` | 10.07 | 6.60 |
| Forest | green gradient, `#0B2218` to `#1D4935` | 10.21 | 6.75 |
| Black | flat black, the lightest for a slow connection | 21.00 | 12.93 |

- A new theme is dark, with white text and a background made with CSS, or an image with its license
  recorded in [Licenses](#licenses). It does not need the `scrim` if it passes without it.
- `tests/e2e/theme.spec.js` measures every theme of `src/themes.ts` in the pixels of the background, at
  its worst point, with the targets below, and runs axe on its screens.
- The theme is there from the first paint: a script in `index.html` reads it before the app starts. A saved
  theme that no longer exists becomes the default, so do not reuse the identifier of a removed one.

### Contrast

Targets: 4.5:1 for text (WCAG AA), 3:1 for necessary graphical parts and **7:1 for text over the image**,
as a margin for video compression. Ratios calculated with the WCAG 2 formula; colors with transparency
were composited over the background before the calculation.

The table is for Weave. The worst case of the image is its lightest pixel, `rgb(120, 124, 133)`, at x=1136, y=3 of the 1440×900
file. Measured in the app at nine window sizes, it falls behind the menu at 1200×900; there are only icons
there, which need 3:1, and the texts were at 5.04:1 or more. Since long titles and new screens can occupy
any position, the rule uses the worst pixel for all text over the image.

| Combination | Ratio |
|---|---|
| White text over the lightest pixel, with `scrim` | 7.26 |
| White text over the average color of the image, with `scrim` | 16.30 |
| White text if the image does not load (`background`) | 13.65 |
| Button: text over the button | 12.93 |
| Button on hover | 21.00 |
| Disabled button | 6.64 |
| Button over the lightest pixel (graphical) | 4.47 |
| Secondary button: text and border over the lightest pixel | 7.26 |
| Secondary button on hover | 9.91 |
| Field: icon over white | 10.37 |
| Field: error border over white | 5.81 |
| Tour: text over white | 10.37 |
| Tour: main button | 9.91 |
| Tour: main button on hover | 13.65 |
| Tour: secondary button | 9.25 |
| Tour: secondary button on hover | 7.31 |
| Volume: fill over the rail (graphical) | 3.16 |
| Focus over a light surface (graphical) | 9.91 |

The volume rail against the lightest pixel of the background, with `scrim`, is at 2.30:1. This is
acceptable because the white fill and handle identify the control and the value.
The hover outline of the title and subtitle has the same color, and the text cursor also says that they are editable.

## Typography

- **Bungee** (`display`): only the room title. It is wide, heavy and withstands compression.
- **Iceland** (`subtitle`, `headline`, `label`), called `Waiting Room Text` in the CSS because of its
  [license](#licenses): subtitle, configuration title, labels and buttons.
  It has thin strokes: never below 20px, nor in running text.
- **Avenir, Helvetica, Arial** (`timer`, `body`, `body-strong`): system fonts. The result varies by
  machine: Avenir only appears where it is already installed, and the project does not distribute it.

Rules:

- **Weight 400 in Bungee and Iceland.** Both exist only in that weight; `bold` would be a synthetic
  bold made by the browser, which closes the gaps in the letters.
- **Timer with the size of the title.** It is the information the audience checks most and
  the one with the thinnest strokes. `tnum` keeps the digits from moving every second.
- **`display`, `subtitle` and `timer` grow with the window**, always with the same size,
  `--content-size` in `src/tokens.css`. The tokens above have the smallest one: 72px up to
  1280×720, 96px in 1920×1080 and 120px from 2560×1440 on. The width and the height both limit it, so a
  wide and short window does not overflow. They grow less than the window, so that a title of 100 characters
  still fits in 1920×1080 and the zoom of the browser still enlarges them (WCAG 1.4.4).
- **Minimum text of 16px**, including on phones.
- **The tour sets `body` itself**, because it is created outside `#app`.

The `sm` group applies up to 600px; `body` and `body-strong` do not change. Iceland does not have the `…`
character.

## Layout

Single centered column. The spacing scale is 5, 10, 15, 25, 50 and 75px.

- **Breakpoint:** only one, 600px (`max-width: 600px` is a phone).
- **Home screen:** content centered on both axes; `2xl` between the message and the timer, down
  to `lg` in a short window. Above 72px, this gap and the ones of the title grow with the text.
  A long title makes the page taller, and never covers the menu or the footer.
- **Configuration:** column with 40% of the width (80% on phones), 10vh from the top; `md` between the
  fields, `lg` before and between the buttons (`sm` between them on phones). Language and theme share a
  row, except on phones. The buttons are visible without scrolling in 1280×720, also with the notice of a
  link and an error on the song: a new field has to keep that.
- **Menu:** top right corner. **Player:** bottom left corner, `lg` from the edges.
  **Footer:** centered at the bottom.
- **Page:** 100% of the window, with minimum height `page-min-height`.
- **Touch targets:** `control-height` (44px) on both axes, even when the icon is 24px.

## Elevation & Depth

Flat interface. Only the tour balloon and the dialog float, with `--shadow-tour` and the `overlay` behind.
Do not use shadows on text or buttons: compression turns them into a blur.

## Shapes

`sm` on fields and on the buttons of the tour and the dialog, `md` on the tour balloon, its highlight and the dialog, `lg` on buttons, `full` on the
volume. Dividers use `stroke`.

## Motion & Micro-interaction

- `state-change`: controls that appear, hover and focus. `surface-enter`: volume and tour.
- Animate only `opacity` and `transform`; do not animate width.
- Nothing moves in a loop. Only the timer digits change by themselves: continuous motion consumes the
  video bitrate and makes the text less sharp.
- With `prefers-reduced-motion: reduce`, no transitions or smooth scrolling.
- The "Saved" confirmation lasts 2s. The tour starts 3s after opening, only on the first visit.

## Voice & Content Strategy

- **Tone:** welcoming, brief and clear. No jargon, irony or excessive ellipses.
- **Form:** short sentences, with only the first letter capitalized. Bungee already displays everything in
  capitals; do not write the text in all caps.
- **Terms:** "meeting", "timer", "song", "options". One term per concept.
- **Buttons:** verb or result: "Save", "Next". The confirmation changes the label: "Saved".
- **Errors:** say what happened and what to do: "Invalid link. Paste a YouTube video or playlist URL."
- **Time:** `mm:ss`, or `hh:mm:ss` from one hour on, always with two digits.
- **Language:** English and Portuguese, under the same rules, in `src/messages.ts`. In Portuguese, the terms are
  "reunião", "contagem", "música" and "opções". The default title and subtitle follow the language; what the user
  typed is never translated.

## Components

Focus, on all of them: a `stroke` ring with a 2px offset, in `focus` over the background and
`focus-on-surface` over light surfaces. Never remove the outline without putting this one in its place.
Every control visible only on hover also appears on focus and touch.

| Component | Normal | Hover | Active | Disabled | Error |
|---|---|---|---|---|---|
| **Button** | `button` | `button-hover` | `button-active` | `button-disabled`, `not-allowed` cursor; applies during "Saved" | not applicable; the error stays on the field |
| **Secondary button** | `button-secondary`: no fill, with `button-secondary-border` | `button-secondary-hover`, with the border | same as hover | none | not applicable |
| **Field** | `field`, label in `label` above | no change | focused: ring | `primary-disabled` background | `field-error-border` and a message in `body` with an icon, below the field |
| **Theme** | native `select` in a `field`; previews the choice on the whole screen at once, and keeps it only on "Save" | no change | focused: ring | none | none |
| **Menu** | `menu-item`, icon only, with an accessible name | no change; hand cursor | navigates to the screen, shares the room, or enters and leaves full screen | none | none |
| **Volume** | mute icon, no rail | with sound: shows rail and value | with sound: volume icon | muted or zero: rail hidden | none |
| **Timer** | digits; the stopwatch only stays visible at `00:00`; at the end, a message in `subtitle` instead of the digits | shows stopwatch and pause | editing: native radios for duration or start time, their `field`s and confirm, and `button`s as wide as a field for 5, 10 and 15 minutes; a notice in `body` when the start time is tomorrow | no time: pause hidden | `field-error-border` on the field; above the limit, also a message in `body` with an icon, below the fields |
| **Player** | video without a border | shows `player-handle`: 44px target, icon in `icon` | dragging: no change | "Show player" unchecked: hidden | YouTube's own message; without a connection, a message in `body` with an icon above the footer, even when hidden |
| **Tour** | `tour`, `tour-button`, `tour-button-secondary` | `-hover` variations | same as hover | none | none |

- **Title and subtitle** are editable in place. Hover shows the text cursor and a dashed `stroke` in `outline`, with the
  offset of the focus ring, which is solid and replaces it. Touch has no hover: a tap focuses the text and shows the
  ring. Without interaction nothing says that they are editable, because the audience sees the screen. If the browser does not store
  the change, a message in `body` with an icon says so for 10s, because the audience also sees it.
  An empty title shows the default one. An empty subtitle takes no space, and the settings fill it again.
- **End of the countdown:** "Starting now" takes the place of the digits, because `00:00` is also a timer
  that never started, and one text reads better from a distance than two. It does not move, blink or
  sound, and stays until a new countdown, for up to 6 hours. A link whose time has passed has only its notice.
- **Tooltip:** every control that only has an icon shows its accessible name in `tooltip`, with `src/components/Tooltip.vue`
  inside it: 500ms after the pointer starts to move over it, or when Tab reaches it. It never appears after a touch, or for a
  click or a focus that the app moves, because the audience would see it. It stays until the pointer or the focus leaves or the
  controls hide in full screen, and the first Esc closes only it. It goes above the control or, without room, below, inside
  the window and without animation.
- **Duration:** a preset starts the countdown at once, without confirming. The minutes and seconds accept
  more than 59, and the display converts them: 90 minutes become `01:30:00`.
- **Link notice:** below the timer, when a link has just been opened: problems and the offer to save in
  `body`, and `button`s "Save" and "Close". It stays until the user answers and does not return on a reload.
- **Share:** between the volume and the options in the menu. It opens the sharing of the system; closing it shows nothing.
  Without it, "Link copied." appears in `body` to the left of the menu for 2s. If the copy fails, the link appears
  where the link notice does, with a `button` "Close", which gives the focus back to the menu.
- **Full screen:** between the share and the options in the menu, only where the browser allows it, with the state in
  its icon. After 3s without mouse, touch or keyboard, the menu, the footer, the controls of the timer and of the player
  and the cursor leave the screen; the texts, the timer, the messages and the video stay. Any interaction brings
  them back at once, and the tap that does it presses nothing. A control with the focus ring, the form of the timer, the tour,
  the link notice and the error of a change not stored keep them. Outside full screen nothing hides.
- **Player with the keyboard:** the arrow keys move it or change its width, from its two handles. Only
  "Show player", in the settings, hides it.
- **Focus:** a control that leaves the screen gives the focus to the one that opened it or, without one, to `main`.
- **Tour:** "Skip", a `tour-button-secondary` at the left of every step but the last, and Esc both leave it. The keys
  work wherever the focus is, except in a control that uses them, such as the highlighted text.
  The balloon goes above or below its target, on the side with more room, and always stays inside the window: without
  room, it covers part of the target. In a window shorter than the balloon, its text scrolls and the buttons stay visible.
- **Song:** below the field, a help in `body` that is there also with an error, and "Show player" beside it, only with a valid link.
  The row is as tall as the checkbox without it, so that the buttons do not move; not with an error, to keep them visible.
- **Language selector:** first in the settings, a native select in the shape of the **Field**. It applies at once, without "Save".
- **Defaults:** a secondary button, so that its shape tells it from "Save". It applies at once, without a dialog, and becomes "Undo",
  with an icon, in the same place and with the focus. "Undo" brings back the saved options and what was typed and not saved, which stays unsaved.
  It stays until the fields change, a "Save" or leaving the configuration. It does not turn the sound on again.
- **New version:** a message in `body` and an "Update" `button`, only in the configuration, which the audience does not see.
- **Unsaved changes:** a native modal `dialog` in the colors and width of the tour, without animation, only when leaving the configuration, or updating, with changes.
  "Save" (`tour-button`), "Discard" and "Keep editing" (`tour-button-secondary`) are one below the other, `control-height` tall. The focus starts on "Keep editing", which Esc also chooses.
  An invalid song returns to its field. To close or reload the page, the browser asks with its own text.
- **Checkbox and radio:** native, with the label in `body`. **Footer:** `body`, links in `body-strong`.

### Iconography

Font Awesome Free 5, solid style; brands only for GitHub and YouTube. Control icons use `icon`; the ones in
the title follow the text size. Do not mix icon families. The gear is only for
the options, and the stopwatch only for the countdown.

## Do's and Don'ts

- **Do:** use the tokens by their role. If one is missing, propose it here before writing the value in code.
- **Do:** check the screen reduced to about 480px wide; title, subtitle and timer must remain legible.
- **Do:** measure the contrast at the lightest point of any new background.
- **Do:** indicate state by shape or text, in addition to color.
- **Don't:** use `opacity` to lighten text or a button; the contrast then depends on the background.
- **Don't:** inherit default library colors (blue, green).
- **Don't:** use bold in Bungee or Iceland.
- **Don't:** add new controls or text that compete with the title, subtitle and timer.
- **Don't:** add an animated background, background video or continuous animation.

## Inventory

Values that are still outside the tokens, and why.

| Value | Where | Destination |
|---|---|---|
| `#2A2E34` | `site.webmanifest`: `theme_color` and `background_color`; `theme-color` in `index.html` | stays: they do not read CSS. A unit test compares them with `background` |
| `600px` | breakpoint in the `@media` rules | stays: CSS variables do not work there |
| `clamp(72px, 24px + min(3.75vw, 6.67vh), 120px)` | `--content-size`: size of the title, subtitle and timer | stays: the format of the front matter only accepts a fixed size. A unit test compares its minimum with the tokens |
| `100vh`, `20vh`, `10vh`, `40%`, `80%` | page height, space above the timer, configuration column | stay: they are the Layout rules |
| `1em`, `2lh` and similar | icons that follow the text, editable text, two lines of a notice | stay: they are relative to a token |
| `400`, `25`, `5` | `Tour.vue`: width, distance and corner of the balloon and highlight | stay: the script calculates the position with `tour-max-width`, `lg` and `rounded.md` |
| `100`, `200`, `20` | `YoutubePlayer.vue`: smallest and initial width, and step of the arrow keys | stay: sizes of the video, not of the interface |

## Licenses

Checked at the source on 2026-12-25.

| Item | License | Source |
|---|---|---|
| Bungee | SIL OFL 1.1, © The Bungee Project Authors | [google/fonts, `ofl/bungee`](https://github.com/google/fonts/tree/main/ofl/bungee) |
| Iceland | SIL OFL 1.1, © 2011 Cyreal, reserved name "Iceland" | [google/fonts, `ofl/iceland`](https://github.com/google/fonts/tree/main/ofl/iceland) |
| Avenir, Helvetica, Arial | not distributed; used only if installed on the machine | not applicable |
| Font Awesome Free 5.14.0 | icons CC BY 4.0; brands belong to their owners | attribution in `index.html`; paths in `src/components/Icon.vue`, copied from the `fontawesome-free` package; [`LICENSE.txt`](https://github.com/FortAwesome/Font-Awesome/blob/5.14.0/LICENSE.txt) |
| `background-dark*.avif` and the background of `website-card.jpg` | unknown origin, to be confirmed with the maintainer | added as `background-dark.jpg` in commit `2386783`, with no authorship, license or metadata |
| App icon (hourglass) | unknown origin, to be confirmed with the maintainer | current version added in commit `bcde900`, with no authorship or license |

`public/fonts/` has the fonts with their OFL texts. According to the
[OFL FAQ](https://openfontlicense.org/ofl-faq/) (2.6), generating a subset is modifying the font, and the
modified version normally cannot use a reserved name: that is why the Iceland file, and its family in the
CSS, are called "Waiting Room Text". To generate them again from the files in google/fonts, use
`pyftsubset` (fonttools) with `--flavor=woff2 --no-hinting --name-IDs='*'` and:

- **Bungee:** `--unicodes=U+0000-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2122,U+2191,U+2193,U+2212,U+2215`,
  the Latin alphabets, including Portuguese and Vietnamese.
- **Iceland:** `--unicodes='*'`; the font only has 216 characters. Then replace the name in the records 1, 3,
  4 and 6 of the `name` table and remove record 7.

Characters outside the fonts, such as Cyrillic, Chinese and emoji, use the `sans-serif` of the system.
