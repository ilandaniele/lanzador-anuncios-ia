---
name: Lanzador
description: A public weather bulletin for ad money; urgency legible at a glance through one grade scale.
colors:
  paper: "#fbfbfa"
  surface: "#ffffff"
  surface-sunken: "#ebefee"
  surface-raised: "#ffffff"
  ink: "#15202b"
  ink-muted: "#465462"
  ink-subtle: "#5f6b78"
  rule: "#d5dce1"
  rule-strong: "#7c8a97"
  primary: "#2342c2"
  primary-hover: "#1a3299"
  primary-soft: "#e8ecfb"
  on-primary: "#ffffff"
  pencil: "#4b5563"
  gain: "#0e7146"
  gain-soft: "#e3f4ea"
  loss: "#b42318"
  loss-soft: "#fde8e6"
  warn: "#7a4f00"
  warn-soft: "#fff3d1"
  focus: "#2342c2"
  scrim: "rgb(21 32 43 / 0.48)"
  grade-ok: "#1a8f55"
  grade-ok-ink: "#0b6a3e"
  grade-watch: "#c79200"
  grade-watch-ink: "#7a5a00"
  grade-warn: "#e8730c"
  grade-warn-ink: "#9c4a00"
  grade-severe: "#d92d20"
  grade-severe-ink: "#b42318"
typography:
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.728rem"
    fontWeight: 600
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.44rem"
    fontWeight: 600
  lead:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 400
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    fontFeature: '"tnum" 1'
  body-sm:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.833rem"
    fontWeight: 400
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.833rem"
    fontWeight: 600
    letterSpacing: "0.025em"
  label-xs:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "0.694rem"
    fontWeight: 600
    letterSpacing: "0.025em"
rounded:
  xs: "3px"
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.paper}"
  button-ghost:
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.primary-soft}"
  button-danger:
    backgroundColor: "{colors.loss}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "40px"
  alert-grade-severe:
    textColor: "{colors.grade-severe-ink}"
    typography: "{typography.label-xs}"
    padding: "0 0 0 8px"
  chip-toggle-pressed:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  segmented-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    padding: "0 12px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "16px"
---

# Design System: Lanzador

## Overview

**Creative North Star: "Parte meteorológico"**

The app reads like a national weather service bulletin, but for ad money. Each ad account is a station that reports its conditions. Each recommendation is a graded alert, and the owner can see where to act in one glance. The material is paper: a near-white sheet ruled with 1px hairlines. There is one grotesque (Archivo) for everything, with small uppercase tabular labels as station metadata. Depth comes from rules and position. Cards and shadows do not carry it.

Density is high and calm. Rows, not tiles. Numbers are tabular everywhere, and bars are drawn in plain CSS with length exactly proportional to value. The four-step alert grade scale (ok, watch, warn, severe) is the only strong color in the world. The working blue (primary) belongs to actions and selection, never to status. Dark mode is a full token swap to a night-sky navy paper. The structure does not change.

Motion is short and quiet: ease-out (cubic-bezier(0.23, 1, 0.32, 1)) over 150 to 250ms, on transform and opacity only. Pressables scale to 0.97 on press, and reduced motion zeroes every transition.

**Key Characteristics:**

- Near-white paper, 1px hairline rules, no decorative surfaces.
- Archivo for every role; tabular numerals on by default.
- Small uppercase tracked labels as station metadata and section heads.
- Grade scale as the only strong color, carried by a 3px left bar.
- Fixed 1.2 type ratio; rem-based.
- Ease-out motion, 150–250ms, press scale 0.97, reduced motion respected.

## Colors

A cool, desaturated ink-and-paper neutral set. One working blue for actions, plus a four-step public-warning grade scale that is the only loud color.

### Primary

- **Bulletin Blue** (primary): buttons, links, the ghost action, the selected segment, the active tab underline, the in-progress status bar, and the focus ring. **Deep Bulletin Blue** (primary-hover) is its hover. **Blue Wash** (primary-soft) fills pressed toggle chips, ghost hover and text selection.

### Tertiary (Grade scale)

- **Verde Escalar** (grade-ok / grade-ok-ink): grade "ok" and the ready status. The bar uses the base tone and the label uses the darker ink tone for contrast.
- **Amarillo Vigilar** (grade-watch / grade-watch-ink): grade "watch".
- **Naranja Pausar Pronto** (grade-warn / grade-warn-ink): grade "warn" and the warn status.
- **Rojo Pausar Ya** (grade-severe / grade-severe-ink): grade "severe" and the error status.

### Secondary (Deltas and feedback)

- **Gain Green** (gain, gain-soft): better-than-before deltas and success toasts.
- **Loss Red** (loss, loss-soft): worse-than-before deltas, invalid field borders, the danger button and error toasts.
- **Caution Ochre** (warn, warn-soft): inline caution text and notices outside the grade scale.

### Neutral

- **Bulletin Paper** (paper): page background, sidebar, bottom nav and sticky table heads.
- **Sheet White** (surface, surface-raised): controls, chips, cards and floating layers.
- **Sunken Slate** (surface-sunken): disabled fills, the bar track and row hover (at 40%).
- **Ink** (ink): primary text and the active nav bar.
- **Muted Ink** (ink-muted) and **Subtle Ink** (ink-subtle): metadata, labels, inactive nav, disabled text and the neutral bar fill.
- **Hairline** (rule): every divider, section rule and table rule.
- **Strong Rule** (rule-strong): control borders and the paused status bar.
- **Pencil** (pencil): draft status and dashed placeholder outlines.
- **Scrim** (scrim): the backdrop behind dialogs.

### Named Rules

**The One Loud Scale Rule.** Strong color means grade. Only the grade scale (plus gain/loss on deltas) may signal state. Primary blue signals "you can act here", never "something is wrong".

**The Ink-On-Label Rule.** Grade bars use the base tone. Grade text always uses the matching `-ink` tone, which is darker in light mode and lighter in dark mode, so labels stay legible on paper.

## Typography

**Display Font:** Archivo Variable (with Archivo, system-ui)
**Body Font:** Archivo Variable (with Archivo, system-ui)

**Character:** One sober grotesque, the way a public bulletin uses one face. Hierarchy comes from weight, size and uppercase tracking, never from a second family. Tabular numerals are on at the body level so every column of money aligns.

### Hierarchy

- **Headline** (600, 1.728rem): rare page titles (two or three pages).
- **Title** (600, 1.44rem): the default page title (`h1`), dialog titles and KPI values.
- **Lead** (400, 1.2rem, balanced, max 65ch): the one-sentence bulletin summary under the Hoy title.
- **Body** (400, 1rem): row text, alert text (500 weight), form text.
- **Body small** (400, 0.833rem): metadata, deltas, captions and helper text.
- **Label** (600, 0.833rem, 0.025em tracking, UPPERCASE): bulletin section heads ("ESTADO GENERAL", "ESTACIONES") and nav items (nav at 400 when inactive).
- **Label xs** (400–600, 0.694rem, 0.025em tracking, UPPERCASE): grade and status labels, column heads, currency codes and the date line.

### Named Rules

**The 1.2 Ladder Rule.** Sizes come only from the 1.2 ratio ramp (0.694 / 0.833 / 1 / 1.2 / 1.44 / 1.728 / 2.074rem). There are no in-between sizes.

**The Station Metadata Rule.** Metadata (column heads, currency, date, grade) is set small, uppercase and tracked. Content (names, sentences, numbers) is set in sentence case. Never uppercase a sentence.

## Layout

The app is a fixed 232px left rail on md and up, with a 56px top bar ruled by a hairline. Content padding is 16px on mobile and 24px on desktop. Below md, the rail becomes a 64px bottom tab bar with a "more" drawer, and content reserves 80px plus the safe-area inset at the bottom. The AI chat docks as a 400px right panel on xl and as a sheet below that.

Sections are bulletin blocks. Each has an uppercase label head on a bottom hairline, then content, with 32px between blocks. Lists are hairline-divided rows with 12px vertical padding. Station tables use a 1.6fr name column plus four equal columns on desktop. On mobile they collapse to a two-column definition grid, and each cell shows its own small uppercase label. Spacing runs on a 4px base, with 8, 12, 16 and 32px doing almost all the work. Prose caps at 65ch. Touch targets grow from 40px to 44px on coarse pointers.

## Elevation & Depth

The resting page is flat. Hairlines, the sunken tone and position carry structure. No resting card or row casts a shadow. Shadows exist only for layers that float above the paper. A 1px inset shadow is used as a rule where a border would shift layout (the tab strip and the sticky table head).

### Shadow Vocabulary

- **Floating layer** (`box-shadow: 0 16px 48px rgb(21 32 43 / 0.2)`): dialogs, toasts and the docked chat panel.
- **Popover** (`box-shadow: 0 4px 12px rgb(21 32 43 / 0.12)`): combobox listbox.
- **Rule-as-shadow** (`box-shadow: inset 0 -1px 0 var(--color-rule)` / `0 1px 0 var(--color-rule)`): tab strip base and sticky table head.

### Named Rules

**The Paper Stays Flat Rule.** If it sits on the page, it gets a hairline, not a shadow. Only overlays that leave the page plane are lifted.

## Shapes

Corners are slight and functional. Chips and grade-adjacent marks use 3px. Controls and buttons use 6px. Placeholder outlines use 8px. Cards, dialogs and toasts use 12px, and dialogs become top-rounded bottom sheets on mobile. Bars and the grade mark are square. The recurring silhouette is the 3px left bar, shared by the grade label, status chips and the active nav item.

## Components

### Buttons

Plain and firm, with no fill gradient or lift.

- **Shape:** gently squared (6px), minimum height 40px (44px on coarse pointers), 16px horizontal padding, weight 500.
- **Primary:** Bulletin Blue fill with on-primary text. Hover moves to Deep Bulletin Blue.
- **Secondary:** sheet-white fill, Strong Rule 1px border, ink text. Hover moves to paper and active to sunken. This is the default for alert actions ("Pausar", "Escalar").
- **Ghost:** blue text with no border. Hover fills with Blue Wash. Used for "Ver en Meta" style secondary links.
- **Danger:** Loss Red fill. Hover darkens via brightness(0.9).
- **Press / Focus:** transform scale(0.97) over 150ms ease-out. Focus is a 2px outline in the focus color with a 2px offset. Disabled uses aria-disabled with a sunken fill, subtle text and a reason exposed to screen readers.

### Chips

- **Toggle chip:** 3px radius, 1px Strong Rule border on sheet white. When pressed, the border turns blue and the fill turns Blue Wash.
- **Neutral / removable chip:** the same shape with an ink border tone.
- **Status chip:** uses the AlertGrade construction (3px left bar plus uppercase label). Tones are ready (ok), error (severe), warn, progress (blue), paused (Strong Rule) and draft (Pencil).

### Cards / Containers

- **Corner Style:** 12px (8px for dashed placeholders).
- **Background:** transparent or sheet white over paper.
- **Shadow Strategy:** none at rest (see Elevation).
- **Border:** 1px Hairline. Loss Red marks destructive zones. A dashed 1.5px Pencil border marks empty drop and placeholder slots.
- **Internal Padding:** 16px.
- Cards are reserved for discrete objects (proposals, plans, connections, AI suggestions). Bulletin data (KPIs, alerts, stations, activity) is always ruled rows, never cards.

### Inputs / Fields

- **Style:** 40px minimum height, 6px radius, 1px Strong Rule border, sheet-white fill, 8px by 12px padding.
- **Focus:** the border turns blue and a 2px focus outline is added. Hover darkens the border to Muted Ink.
- **Error / Disabled:** a 2px Loss Red border. Disabled uses a sunken fill with subtle text.

### Navigation

- **Sidebar:** uppercase 0.833rem tracked items, 40px tall, each with a 3px left bar. The active item gets an ink bar, ink text and weight 600. Inactive items are Muted Ink, and hover (fine pointers only) fills sunken. Items press to scale 0.97 from the left origin.
- **Bottom nav (mobile):** a 64px tab bar of uppercase labels with ink and weight 600 for the active tab. The "more" drawer reuses the left-bar list.
- **Tabs:** a 2px blue underline on the selected tab over a hairline base. Arrow keys move between tabs.
- **Segmented control:** a bordered strip. The selected segment fills Bulletin Blue.

### Alert Grade (signature)

The world's one memorable mark: a 3px left bar in the grade tone, followed (8px gap) by the grade label in 0.694rem semibold uppercase tracked tabular text in the grade's ink tone. It ranks every recommendation in "Qué hacer ahora" and labels account status. Its class is shared with the status chip, so status and grade read as one language.

### Proportional Bar

An 8px square-ended bar on a Sunken Slate track. Its width is exactly value/max, with no rounding, gradient or animation. The neutral fill is Subtle Ink, and grade or primary tones are used only when the bar encodes that meaning.

### Delta

Small text (0.833rem, tabular) with a ▲/▼/= direction mark and a signed percent. It is gain green or loss red when direction has a verdict, and muted when neutral. The full phrase is announced to screen readers.

## Do's and Don'ts

### Do:

- **Do** separate bulletin content with 1px Hairline rules and 12px row padding.
- **Do** mark urgency only with the AlertGrade bar and the four grade tones; use the `-ink` tone for grade text.
- **Do** set metadata in uppercase, 0.694–0.833rem, tracked 0.025em; keep content in sentence case.
- **Do** keep tabular numerals on for every number and draw bars at exact proportional width.
- **Do** animate only transform and opacity with ease-out cubic-bezier(0.23, 1, 0.32, 1), 150–250ms, and press pressables to scale(0.97).
- **Do** route every color through tokens so dark mode swaps cleanly.

### Don't:

- **Don't** use the grade scale for decoration, branding or non-urgency categories.
- **Don't** use primary blue to signal status or severity.
- **Don't** put a resting shadow on cards, rows or KPI blocks; shadows are for floating layers only.
- **Don't** introduce a second typeface or sizes off the 1.2 ramp.
- **Don't** use gradients, glass/backdrop blur, or grey-shadow card kits.
- **Don't** wrap KPIs, alerts or station rows in cards.
