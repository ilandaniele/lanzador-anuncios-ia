---
name: Lanzador
description: White cards on a cool grey page, one blue for every action, and a navy-to-blue hero that carries the day's spend.
colors:
  paper: "#eef0f5"
  surface: "#ffffff"
  surface-sunken: "#e4e6eb"
  surface-raised: "#ffffff"
  fill: "#e4e6eb"
  fill-hover: "#d8dbe2"
  ink: "#1c2b33"
  ink-muted: "#4b4f56"
  ink-subtle: "#606770"
  rule: "#dadde1"
  rule-strong: "#7c8a97"
  primary: "#0a5fd9"
  primary-hover: "#0852c2"
  primary-soft: "#e7f0fe"
  on-primary: "#ffffff"
  accent: "#7c3aed"
  hero-from: "#0a1a45"
  hero-via: "#0a55d6"
  hero-to: "#1a73e0"
  on-hero: "#ffffff"
  pencil: "#4b5563"
  gain: "#0e7146"
  gain-soft: "#e3f4ea"
  loss: "#b42318"
  loss-soft: "#fde8e6"
  warn: "#7a4f00"
  warn-soft: "#fff3d1"
  focus: "#0a5fd9"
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
    fontWeight: 700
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
  xs: "6px"
  sm: "10px"
  md: "12px"
  lg: "16px"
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
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.fill-hover}"
  button-ghost:
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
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
    height: "44px"
  option-card-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
---

# Design System: Lanzador

## Overview

**Source:** the owner's reference screenshots ("Cargador de anuncios"), adopted as the product look in December 2026. It replaces the earlier flat "weather bulletin" style.

White cards float on a cool grey page. One blue marks everything you can press. The day's spend sits in a navy-to-blue hero, and the rest of the screen stays quiet so that number leads. Forms are numbered cards read from top to bottom, with a live summary beside them.

**Key characteristics:**

- Grey page, white 16px-radius cards, one soft shadow.
- Bold dark titles; small uppercase grey labels; large bold numbers.
- One saturated surface per screen at most: the hero on Hoy and Métricas.
- Archivo everywhere, with tabular numerals on by default.

## Colors

- **Primary** is for actions, links, the active tab, the selected option and focus. `primary-soft` fills selected options and ghost hover. It never signals status.
- **Hero** (`hero-from`, `hero-via`, `hero-to`, `on-hero`) is used only by the KPI hero card on Hoy and Métricas.
- **Accent** (violet) appears in the brand mark and as the second color that tells Business Managers apart. It is never an action color.
- **Grade scale** (ok, watch, warn, severe) ranks urgency. Marks use the base tone, text uses the `-ink` tone.
- **Gain / loss / warn** are for deltas, validation and notices, each with a `-soft` fill.
- **Neutrals:** `paper` is the page, `surface` the card, `fill` the secondary button, `surface-sunken` bar tracks and disabled fills, `rule` hairlines inside cards.

Every color goes through a token in `src/web/styles/tokens.css`. Dark mode swaps the tokens; structure does not change. Body text keeps at least 4.5:1 contrast in both themes.

## Typography

Archivo is the only family. Sizes come from the 1.2 ramp in the tokens (0.694 / 0.833 / 1 / 1.2 / 1.44 / 1.728 / 2.074rem). The hero spend is the single size above it.

- **Page title:** bold, 1.728rem, tight tracking.
- **Card title:** bold, 1.2rem.
- **Field and metric label:** semibold, 0.833rem, uppercase, tracked, muted ink (`labelClass`).
- **Body:** 1rem. Prose caps at 65ch. Never uppercase a sentence.

## Layout

- **Header:** one white bar with a hairline below: brand mark, workspace, navigation, then Meta status, AI and account controls. Navigation moves to a second row when it does not fit, and to a 64px bottom bar below `md`.
- **Page:** centered, 1388px maximum including gutters; 16px gutters on mobile, 24px from `md`.
- **Launcher:** 1180px maximum, step cards at left and the sticky summary at right from `lg`, with the action bar at the bottom of the window.
- **Two-column fields** from `md`, one column below.
- Spacing runs on a 4px base. Touch targets are at least 44px on coarse pointers.

## Elevation & Depth

- **`shadow-card`:** every resting card.
- **`shadow-hero`:** the hero only, tinted blue.
- **Floating layers** (dialogs, toasts, popovers, chat) keep their own stronger shadow.

Cards are never nested. Inside a card, hairlines and spacing do the separating.

## Shapes

6px for chips and small marks, 10px for controls and buttons, 12px for inner blocks, 16px for cards. Step numbers, count badges, status pills and budget amounts are fully round.

## Components

- **Button:** primary is blue, secondary is grey fill without border, ghost is blue text, danger is red. Press scales to 0.97 in 150ms. Disabled uses `aria-disabled` with a reason for screen readers.
- **Field:** uppercase label above a 44px bordered control. Focus turns the border blue and adds a 2px outline. Errors use a 2px red border.
- **Option card:** 2px border; selected is blue border on `primary-soft`.
- **Step card:** white card with a round step badge and bold title. The badge is blue for the current step and green with a check when complete.
- **Summary card:** hairline rows with the label at left, a bold value at right and a green check when filled.
- **Wizard action bar:** white bar; what is missing at left in amber, buttons at right.
- **KPI hero:** gradient card with the spend, then purchases, ROAS and cost per purchase, each against yesterday.
- **Business card:** white card with a thick colored top edge, name in the same color, spend, share of the total as a bar, then its metrics.
- **Navigation tab:** semibold muted text; active is blue with a 3px underline on the header's edge. Pending actions show as a round red count.
- **Alert grade:** 3px left bar in the grade color plus an uppercase label in the grade's ink tone. The label carries the meaning, so color is never the only signal.
- **Proportional bar:** width is exactly value over maximum.

## Motion

Only transform and opacity move, for 150 to 250ms, with `cubic-bezier(0.23, 1, 0.32, 1)`. Reduced motion turns transitions off.

## Do's and Don'ts

- **Do** use `cardClass`, `labelClass` and `controlClass` from `src/web/components/classes.ts` instead of repeating their styles.
- **Do** keep one primary button per view.
- **Do** use SVG icons from `Icon.tsx`.
- **Don't** add a second gradient surface or put gradients on buttons or text.
- **Don't** use primary blue for status, or the grade scale for decoration.
- **Don't** nest cards, add a second typeface, or use emoji as icons.
