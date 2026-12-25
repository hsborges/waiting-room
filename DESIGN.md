---
# DESIGN.md "alpha" format; validate with: npx @google/design.md@0.5.0 lint DESIGN.md
version: alpha
name: Meeting Waiting Room
description: Dark, high-contrast waiting screen, made to be shared in a video call.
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
    fontFamily: Bungee, cursive
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1.2
  subtitle:
    fontFamily: Iceland, cursive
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
    fontFamily: Iceland, cursive
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1
  label:
    fontFamily: Iceland, cursive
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
      fontFamily: Bungee, cursive
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1.2
    subtitle:
      fontFamily: Iceland, cursive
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
      fontFamily: Iceland, cursive
      fontSize: 40px
      fontWeight: 400
      lineHeight: 1
    label:
      fontFamily: Iceland, cursive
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

The tokens above are the official values; the text explains when and why to use them. They describe the
proposed identity. The code still uses the old values, listed in [Inventory](#inventory), until #45
applies the tokens as CSS variables. The main sections from Overview to Do's and Don'ts are the format's.

## Overview

The app fills the presenter's screen while the meeting has not started. Whoever reads it is on the other
side of a video call: they see a thumbnail, from a distance, in compressed video. Therefore:

- **Personality:** welcoming, calm and direct, with a touch of signboard lettering in the title.
- **Hierarchy:** title, subtitle and timer are the content. The rest is controls and stays discreet.
- **Appearance:** monochromatic. Large white text on a dark background, with no accent color.
- **Reading from a distance:** what the audience needs to read uses `display`, `subtitle` or `timer`.
  Nothing smaller than that may carry information essential to the audience.

**App icon:** hourglass inside a circular arrow (`public/favicon*`, `android-chrome-*`,
`apple-touch-icon.png`). It represents the product in the browser tab and when installed; it does not
appear inside the screen. The stroke is black on transparent and disappears on dark tabs: the next version
needs a light base. On the screen, the brand is the title flanked by a microphone and headphones.

**Background image:** `src/assets/background-dark.jpg`, a dark diagonal weave with light in the top right
corner. It uses `cover`, always with the `scrim` above it and `background` below it. New backgrounds must
be dark, low in detail and pass the same contrast measurement.

## Colors

- **`background`**: average color of the background image. It covers a loading failure, which today would
  leave white text on white, and is used for `theme_color` and `background_color`.
- **`scrim`**: 30% black between the image and the text.
- **`on-background`**: all text, icons and dividers over the background.
- **`primary`** and variations: configuration buttons. `#CACBCC` is the gray that white at 75% opacity
  already produces over the current background, now opaque and stable.
- **`secondary`** and **`secondary-container`**: main and secondary buttons of the tour.
- **`surface`**, **`on-surface`**, **`on-surface-variant`**: fields and tour balloon.
- **`outline`**: volume rail. **`error`**: border of an invalid field, only over `surface`.
- **`overlay`**: darkens the screen during the tour.
- **`focus`** over the dark background and **`focus-on-surface`** over light surfaces.

### Contrast

Targets: 4.5:1 for text (WCAG AA), 3:1 for necessary graphical parts and **7:1 for text over the image**,
as a margin for video compression. Ratios calculated with the WCAG 2 formula; colors with transparency
were composited over the background before the calculation.

The worst case of the image is its lightest pixel, `rgb(120, 124, 133)`, at x=1136, y=3 of the 1440×900
file. Measured in the app at nine window sizes, it falls behind the menu at 1200×900; there are only icons
there, which need 3:1, and the texts were at 5.04:1 or more. Since long titles and new screens can occupy
any position, the rule uses the worst pixel for all text over the image.

| Combination | Today | Proposal |
|---|---|---|
| White text over the lightest pixel | **4.18, fails for text** | 7.26 (with `scrim`) |
| White text over the average color of the image | 13.65 | 16.30 (with `scrim`) |
| White text if the image does not load | **1.00, fails** | 13.65 (`background`) |
| Button: text over the button | 12.06 | 12.93 |
| Button on hover | same as normal | 21.00 |
| Disabled button | same as normal | 6.64 |
| Button over the lightest pixel (graphical) | not measured | 4.47 |
| Field: icon over white | 10.41 | 10.37 |
| Field: error border over white | 5.81 | 5.81 |
| Tour: text over white | 10.41 | 10.37 |
| Tour: main button | 6.42 | 9.91 |
| Tour: main button on hover | **3.54, fails** | 13.65 |
| Tour: secondary button | 9.77 | 9.25 |
| Tour: secondary button on hover | 8.50 | 7.31 |
| Timer picker: active item | **2.50, fails** | removed with #22 |
| Timer picker: `mm`/`ss` header | **2.46, fails** | removed with #22 |
| Volume: fill over the rail (graphical) | **1.44, fails** | 3.16 |
| Focus over a light surface (graphical) | no focus style of its own | 9.91 |

The volume rail against the lightest pixel of the background, with `scrim`, is at 2.30:1. This is
acceptable because the white fill and handle identify the control and the value.

## Typography

- **Bungee** (`display`): only the room title. It is wide, heavy and withstands compression.
- **Iceland** (`subtitle`, `headline`, `label`): subtitle, configuration title, labels and buttons.
  It has thin strokes: never below 20px, nor in running text.
- **Avenir, Helvetica, Arial** (`timer`, `body`, `body-strong`): system fonts. The result varies by
  machine: Avenir only appears where it is already installed, and the project does not distribute it.

Changes from what exists:

- **Weight 400 in Bungee and Iceland.** Both exist only in that weight; the current `bold` is a synthetic
  bold made by the browser, which closes the gaps in the letters.
- **Timer from 57px to 72px**, the same as the title. It is the information the audience checks most and
  the one with the thinnest strokes. `tnum` keeps the digits from moving every second.
- **Minimum text of 16px**, including on phones, where the footer and fields drop to 10px today.
- **The tour uses `body`.** Today it appears in Times, because it is created outside `#app`.

The `sm` group applies up to 600px; `body` and `body-strong` do not change. Iceland does not have the `…`
character.

## Layout

Single centered column. The spacing scale is the one the code already uses: 5, 10, 15, 25, 50 and 75px.

- **Breakpoint:** only one, 600px (`max-width: 600px` is a phone).
- **Home screen:** content centered on both axes; `2xl` between the message and the timer.
- **Configuration:** column with 40% of the width (80% on phones), 10vh from the top; `lg` between the
  fields and between the buttons, `2xl` before the buttons.
- **Menu:** top right corner. **Player:** bottom left corner, `lg` from the edges.
  **Footer:** centered at the bottom.
- **Page:** 100% of the window, with minimum height `page-min-height`.
- **Touch targets:** `control-height` (44px) on both axes, even when the icon is 24px.

## Elevation & Depth

Flat interface. Only the tour balloon floats, with `0 1px 4px rgba(0, 0, 0, 0.2)` and the `overlay` behind.
Do not use shadows on text or buttons: compression turns them into a blur.

## Shapes

`sm` on fields and tour buttons, `md` on the tour balloon and highlight, `lg` on buttons, `full` on the
volume. `lg` rounds the current 7.5px to a whole number. Dividers use `stroke`.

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
- **Errors:** say what happened and what to do: "Invalid link. Paste a YouTube video URL."
- **Time:** `mm:ss`, always with two digits.
- **Language:** English today; Portuguese arrives with #43, under the same rules.

## Components

Focus, on all of them: a `stroke` ring with a 2px offset, in `focus` over the background and
`focus-on-surface` over light surfaces. Never remove the outline without putting this one in its place.
Every control visible only on hover also appears on focus and touch.

| Component | Normal | Hover | Active | Disabled | Error |
|---|---|---|---|---|---|
| **Button** | `button` | `button-hover` | `button-active` | `button-disabled`, `not-allowed` cursor; applies during "Saved" | not applicable; the error stays on the field |
| **Field** | `field`, label in `label` above | no change | focused: ring | `primary-disabled` background | `field-error-border` and a message in `body` with an icon, below the field |
| **Menu** | `menu-item`, icon only, with an accessible name | no change; hand cursor | navigates to the screen | none | none |
| **Volume** | mute icon, no rail | with sound: shows rail and value | with sound: volume icon | muted or zero: rail hidden | none |
| **Timer** | digits; the gear only stays visible at `00:00` | shows gear and pause | editing: two `field` and confirm | no time: pause hidden | `field-error-border` on the field |
| **Player** | video without a border | shows `player-handle`: 44px target, icon in `icon` | dragging: no change | "Show player" unchecked: hidden | YouTube's own message |
| **Tour** | `tour`, `tour-button`, `tour-button-secondary` | `-hover` variations | same as hover | none | none |

- **Title and subtitle** are editable in place. Focus uses the default ring.
- **Checkbox:** native, with its label in `body`. **Footer:** `body`, links in `body-strong`.

### Iconography

Font Awesome Free 5, solid style; brands only for GitHub and YouTube. Control icons use `icon`; the ones in
the title follow the text size. Do not mix icon families.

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

Values in use in the code at v1.4.0 and the destination of each one. "Remove" means that the value must not
survive the application of the tokens.

### Own code

| Current value | Where | Destination |
|---|---|---|
| `Bungee`, `bold` | title (`Home.vue`) | `display`; remove the bold |
| `bold` with Iceland | configuration buttons (`Configure.vue`) | `label`; remove the bold |
| `bold` | main tour button (`Home.vue`) | `body-strong` |
| `bold` | footer links (`MadeWithLove.vue`) | `body-strong` |
| `Iceland` | subtitle, configuration | `subtitle`, `headline`, `label` |
| `Avenir, Helvetica, Arial, sans-serif` | `#app` | `body`, `body-strong`, `timer` |
| `white`, `black`, `transparent` | text, buttons, fields | `on-background`, `surface`, `on-surface`, `on-primary`; `transparent` stays |
| `#3f434c` | tour button | `secondary` |
| `#ffffff` | `site.webmanifest`: `theme_color` and `background_color` | remove; use `background` |
| `opacity: 0.75` | buttons, field icon | remove; `primary`, `on-surface-variant` |
| `opacity: 0`, `opacity: 1` | hidden and visible controls | stay: they are states, not colors |
| `4.5em` | title and subtitle (72px; 45px on phones) | `display`, `subtitle` |
| `4em` | configuration title (64px; 40px on phones) | `headline` |
| `3.75em`, `0.95em`, `0.9em` | timer (57px; 36px on phones); `0.9em` also in button icons | `timer`; `icon` |
| `1.5em` | labels and buttons (24px); menu and field icon on phones | `label`; `icon` |
| `1.1em`, `1em`, `0.85em` | "Show player", field, version in the footer | `body` |
| `1.25em` | GitHub icon (selector that never matches) | remove |
| `1.15em`, `0.4em`, `0.6em`, `0.75em`, `0.85em` | menu, timer and field icons; timer picker | `icon`; `body` in the picker |
| `10px` on `html, body` up to 600px | reduces all texts on phones | remove; `sm` group |
| `3px`, `5px` | margins; `5px` also in the tour highlight | `xs`; `rounded.md` |
| `10px`, `15px`, `25px`, `50px`, `75px` | margins, spacing, rail and timer height | `sm`, `md`, `lg`, `xl`, `2xl` |
| `20` | distance of the tour balloon | `lg` |
| `0px`, `-5px` | `body` margin and hidden volume; menu adjustment on phones | `0px` stays; remove `-5px` |
| `0.5em`, `0.75em` | divider margins | `lg`, `sm` |
| `2%` | text indent in the field | `sm` |
| `2.5em`, `8.75em` | offset of the timer controls | remove; `sm` between items |
| `2px` | dividers | `stroke` |
| `22px`, `25px`, `40px` | field and button height | `control-height` |
| `150px` | button width | `button-width` |
| `500px` | minimum page height | `page-min-height` |
| `100vh`, `100vw`, `100%`, `90%` | page, home screen and full widths | Layout rules |
| `10vh`, `30%`, `40%`, `10%`, `80%` | configuration column | Layout rules; center instead of `30%` and `10%` |
| `600px` | breakpoint | Layout rule |
| `border-radius: 3px` | field | `rounded.sm` |
| `border-radius: 7.5px` | button | `rounded.lg` |
| `0.1s linear` | timer controls | `state-change` |
| `all 0.2s linear` | volume | `surface-enter`, only `opacity` |
| `2000`, `3000` ms | "Saved" and tour start | Motion rules |
| `outline: none` | field | remove; `focus-ring` |

### Styles imported from libraries

The colors below were never chosen by the project. The dimensions in these files go away with them; the
ones that remain valid are in the tokens.

| File | Colors and other values | Destination |
|---|---|---|
| `shepherd.css` | `#fff`, `rgba(0,0,0,.75)`, `#f1f2f3`, `#d6d9db` | `surface`, `on-surface-variant`, `secondary-container`, `secondary-container-hover` |
| `shepherd.css` | `3px`, `5px`, `400px`; `rgba(0,0,0,.2)` | `rounded.sm`, `rounded.md`, `tour-max-width`; shadow in Elevation |
| `shepherd.css` | `#3288e6`, `#196fcc`, `hsla(0,0%,100%,.75)` | remove; `secondary`, `secondary-hover`, `on-secondary` |
| `shepherd.css` | `#e6e6e6`, `hsla(0,0%,50.2%,.75)` | unused: the tour has no title or close button |
| `shepherd.css` | `.3s`, `.5s`; browser default font, 13.33px on buttons | remove; `surface-enter`, `state-change`, `body` |
| `VueTimepicker.css` | `#c03` | `error` |
| `VueTimepicker.css` | `#fff`, `#161616`, `#d2d2d2`, `#797979`, `#a5a5a5`, `#41b883`, `rgba(0,0,0,.08)`, `rgba(0,0,0,.15)` | remove with #22; `field` |
| `antd.css` | `#fff`, `whitesmoke`, `#e1e1e1`, `#e8e8e8`, `#ddd`, `#a7a7a7`, `#9cd5ff`, `#69c0ff`, `#36abff`, `rgba(54, 171, 255, 0.2)` | remove with #24; `volume-rail`, `volume-fill` |
| `antd.css` | `rgba(0, 0, 0, 0.75)`, `rgba(0, 0, 0, 0.15)`, `14px`, `0.3s` | remove with #24; value in `body` |
| `VueDraggableResizable.css` | `#000`, `#eee`, `#333`, `768px` | remove; only `player-handle` |

## Licenses

Checked at the source on 2026-12-25.

| Item | License | Source |
|---|---|---|
| Bungee | SIL OFL 1.1, © The Bungee Project Authors | [google/fonts, `ofl/bungee`](https://github.com/google/fonts/tree/main/ofl/bungee) |
| Iceland | SIL OFL 1.1, © 2011 Cyreal, reserved name "Iceland" | [google/fonts, `ofl/iceland`](https://github.com/google/fonts/tree/main/ofl/iceland) |
| Avenir, Helvetica, Arial | not distributed; used only if installed on the machine | not applicable |
| Font Awesome Free 5.14.0 | icons CC BY 4.0, fonts SIL OFL 1.1, code MIT; brands belong to their owners | header of the files in `public/libs/fontawesome` and [`LICENSE.txt`](https://github.com/FortAwesome/Font-Awesome/blob/5.14.0/LICENSE.txt) |
| `background-dark.jpg` and the background of `website-card.jpg` | unknown origin, to be confirmed with the maintainer | added in commit `2386783`, with no authorship, license or metadata |
| App icon (hourglass) | unknown origin, to be confirmed with the maintainer | current version added in commit `bcde900`, with no authorship or license |

When hosting the fonts (#37), include the OFL text. According to the
[OFL FAQ](https://openfontlicense.org/ofl-faq/) (2.6), generating a subset is modifying the font, and the
modified version normally cannot use a reserved name: for Iceland, rename it or ask for permission. When
replacing Font Awesome with SVG in the code, keep the attribution comment.
