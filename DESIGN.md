---
name: Pinang
description: Rent or buy wedding attire. Shopper app in a phone frame plus a boutique dashboard. Concept project by Raka Ammarputra · sample data.
colors:
  ink: "#2a1e1c"
  maroon: "#7a1f2b"
  maroon-deep: "#5c1520"
  maroon-soft: "#f3e3e1"
  sage: "#4f6544"
  sage-soft: "#e7ecdf"
  gold: "#b08d57"
  white: "#ffffff"
  card: "#fffdf9"
  stage: "#f3f1ee"
  paper: "#f2f0ec"
  line: "#ebe6df"
  muted: "#6e5e56"
  faint: "#75665e"
  red: "#a8281d"
  red-soft: "#fbe6e3"
  amber: "#8f5a10"
  amber-soft: "#fbeed8"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(34px, 4vw, 51px)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  countdown:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "64px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "30px"
    fontWeight: 500
    lineHeight: 1.15
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  product-name:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "18px"
  label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "16px"
rounded:
  invite: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  stage: "18px"
  panel: "20px"
  pill: "99px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "26px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    height: "52px"
    padding: "0 24px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "46px"
  button-dashboard-primary:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 16px"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 14px"
  chip-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  search-pill:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  garment-stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.stage}"
  dashboard-panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.panel}"
    padding: "20px 24px"
  nav-item-active:
    backgroundColor: "{colors.maroon-soft}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.sm}"
    height: "40px"
  status-pill:
    rounded: "{rounded.pill}"
    padding: "3px 10px"
    typography: "{typography.label}"
---

# Design System: Pinang

## Overview

**Creative North Star: "The Wedding Invitation"**

Pinang should feel like holding a good wedding invitation, not browsing a marketplace template. The shopper app is a clean white phone screen where every garment stands on the same pale stage with a soft floor shadow, as in the Fashion Shopping reference Bos chose. The one ornamental moment is the event card on Home: a framed, serif countdown with a thin gold rule and the bride-and-groom pair in Raka's cartoon style. The boutique dashboard follows the Shoplytic reference: white floating panels on a warm grey canvas.

Ink carries action, maroon carries the brand, sage says "fits / available", and gold is only ever a hairline. Serif headlines (Fraunces) give the ceremony; Manrope keeps prices, sizes and dates practical.

**Key Characteristics:**
- White app, garments on a shared pale stage (#f3f1ee) with 18px corners.
- Ink pill CTAs; maroon is reserved for brand, price emphasis and "saved".
- Serif for headlines and the countdown, sans for everything you act on.
- Dashboard as floating 20px panels on warm grey.
- Indonesian copy throughout.

## Colors

Warm neutrals with a deep maroon brand, a sage "yes" and a gold that only draws lines.

### Primary
- **Ink Brown** (ink): the main CTA fill, selected chips and tabs, body text. Hover darkens to pure black.
- **Pinang Maroon** (maroon): the wordmark, saved/favourite state, links, the dashboard's primary button and active nav text, focus rings. **Deep Maroon** (maroon-deep) for selected text; **Blush** (maroon-soft) for active dashboard nav and boutique avatars.

### Secondary
- **Sage** (sage / sage-soft): "Tersedia" availability, good-fit callouts, positive confirmations.

### Tertiary
- **Ribbon Gold** (gold): thin rules on the invitation card, rating stars, diamond bullets. Never a fill.

### Neutral
- **White** (white): app screen, dashboard panels. **Stage** (stage): garment backdrop, search pill, price and order cards, table headers. **Warm Grey** (paper): dashboard canvas and neutral callouts. **Cream Card** (card): icon buttons and cards in the base layer.
- **Hairline** (line): borders and dividers. **Muted** (muted) and **Faint** (faint): secondary and tertiary text, tuned for 4.5:1.

### Status
- **Red** (red / red-soft): unavailable dates, blocking errors. **Amber** (amber / amber-soft): warnings such as tight fitting windows.

### Named Rules
**The Gold-Is-A-Line Rule.** Gold only appears as a 1–1.5px rule, star or bullet outline. It never fills a button, card or background.

**The Ink-Acts Rule.** In the shopper app the main action is always the ink pill. Maroon marks identity and state, not the primary button.

## Typography

**Display Font:** Fraunces (with Georgia)
**Body Font:** Manrope (with system-ui)

**Character:** A soft, slightly old-style serif for ceremony against a modern geometric sans for transactions. Italic Fraunces is used for the wordmark and the countdown only.

### Hierarchy
- **Display** (500, clamp(34px, 4vw, 51px), 1.05, -0.02em): landing headline.
- **Countdown** (italic 500, 64px, 1): days-to-event figure on the invitation card, in maroon.
- **Headline** (500, 30px, 1.15): greeting on Home, dashboard page titles (24px on phones).
- **Title** (500, 21px, 1.2; 18px small): section headings and screen titles.
- **Body** (400, 15px, 1.5): running text.
- **Product name** (600, 14px/18px, sans): card names; prices sit beside them in 800 weight.
- **Label** (600–700, 12–13px): chips, availability, tab labels, status pills. Nothing below 12px.

### Named Rules
**The Serif-For-Feeling Rule.** Fraunces is for headings, the wordmark and the countdown. Prices, sizes, dates and buttons are always Manrope.

## Layout

On desktop the shopper app sits in a 390×844 phone frame (10px dark bezel, 48px corners) beside a 300px note column, separated by a 56px gap. Below 860px the note hides; below 520px the frame disappears and the app fills the screen. Inside the app, content uses a 20px side inset, 22px between stacked blocks and 26px between sections; product grids are two columns with 18px/12px gaps; rails scroll sideways with hidden scrollbars. A sticky CTA bar and a bottom tab bar frame the scroll.

The boutique dashboard is a 268px sidebar plus fluid main inside a 16px gutter. At 1000px and below the sidebar turns into a top bar with short pills (Kalender, Pesanan, Katalog); the calendar's item column narrows from 260px to 172px at 640px, and tables scroll inside their panel.

## Elevation & Depth

Mostly flat, with soft warm shadows reserved for things that float over the stage.

### Shadow Vocabulary
- **Floating icon button** (`0 4px 14px -6px rgba(42, 30, 28, .28)`): back, share and favourite buttons over imagery.
- **Favourite dot** (`0 4px 10px -4px rgba(42, 30, 28, .3)`): the heart on product cards.
- **Sticky CTA** (`0 -10px 30px -20px rgba(42, 30, 28, .35)`): the bar that holds the main action at the bottom.
- **Phone frame** (`0 40px 80px -40px rgba(40, 20, 10, .55)`): the desktop presentation frame only.
- **Garment floor**: a small elliptical radial shadow under each garment plus a 6px drop-shadow on the illustration, so every piece stands on the stage.

### Named Rules
**The Same-Stage Rule.** Every garment sits on the identical stage colour with the same floor shadow, so the eye compares garments, not backgrounds.

## Shapes

Rounded and soft in the shopper app: full pills for CTAs, chips, search and segmented controls; 18px for garment stages and info cards; 12px for size tiles and thumbnails; 16px for radio cards and callouts; circular icon buttons. The invitation card is the exception: nearly square (4px) with a double maroon frame (border plus inset outline) to read as printed stationery. Dashboard panels use 20px corners and pill tabs.

## Components

### Buttons
- **Shape:** full pill.
- **Primary (shopper):** ink fill, white 700 text, 52px tall, 0 24px padding; hover goes to black, press scales slightly. Disabled is a light warm grey with muted text.
- **Ghost:** 46px, ink text with a 1px hairline ring.
- **Dashboard:** 40px pills; the primary one is maroon, secondary is cream with a hairline.

### Chips
- **Style:** 40px white pills, 13px 600 text, hairline border.
- **State:** selected chips turn ink with white text.

### Cards / Containers
- **Garment card:** stage backdrop with 18px corners, product name in 600 sans, price in 800, availability line in sage or red.
- **Info cards (price, payment, order rows):** stage fill, no border, 18px corners.
- **Callouts:** 16px corners, tinted by meaning (sage good, amber warning, red blocking).

### Inputs / Fields
- **Style:** search is a 48px stage-coloured pill with a leading icon. Size picks are 12px tiles; radio cards are 16px.
- **Focus:** 2px maroon outline with a 2px offset. Selected sizes and radios gain an ink inset ring.

### Navigation
- **Shopper:** bottom tab bar on white, 12px labels, faint by default and ink when active.
- **Dashboard:** white sidebar panel (20px corners) with 40px items; hover adds the stage tint; active item is blush with maroon text.

### Invitation event card (signature)
The Home event card: cream paper, double maroon frame, italic serif label, a 64px italic maroon countdown, a gold rule above the date, and the bride-and-groom illustration anchored bottom-left.

### Booking calendar (dashboard)
Rows grouped by garment and size with a 2px group divider, a 52px item column with search, and bookings laid onto day cells.

## Do's and Don'ts

### Do:
- **Do** stand every garment on the same stage colour with the floor shadow.
- **Do** make the main shopper action an ink pill and keep maroon for brand and state.
- **Do** keep gold to thin rules, stars and bullets.
- **Do** keep touch targets at 44px for icon buttons and 40px for chips, with text at 12px or more.
- **Do** label every screen "Concept project by Raka Ammarputra · sample data".

### Don't:
- **Don't** fill anything with gold or add metallic gradients.
- **Don't** use Fraunces for prices, dates, sizes or buttons.
- **Don't** use violet, eyebrow labels above headings, one-sided accent bars or scroll fade-ins.
- **Don't** imitate a real boutique or marketplace brand, and never use PNM mascots.
