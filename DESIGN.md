# DESIGN.md — dark "motion atelier" landing page

Design system captured from the homepage of promptedsite.com, inspected in a browser on
2026-11-13 at 1440×900 (desktop) and 375×812 (mobile). Values are measured from computed
styles and stylesheets, not estimated from screenshots, unless marked *(visual)*.

**What this document covers:** layout, colour, typography, spacing, components, motion and
responsive behaviour — enough to rebuild the page structure.

**What the rebuild deliberately does not take from the source:** its written copy, its
brand name and logo mark, its licensed typefaces, its template preview images/videos and
third-party tool logos. Section 9 lists the substitutions.

---

## 1. Character

A near-black page with a plum glow in the centre, cream text, and one violet accent. The
voice of the page is editorial (large book-weight serif headlines, tight leading) set
against technical detail (mono uppercase labels with wide tracking). Almost every section
is scroll-driven: the page is ~34,600px tall at 1440 wide because six sections pin while
an animation scrubs. Colour comes from the product thumbnails, never from the chrome.

Rules that hold everywhere:

- One accent hue (violet). No second brand colour; gold exists as a token but is unused on the homepage.
- Headlines are serif at weight 400. Emphasis is a *face change* (to a condensed display serif in violet), never bold.
- Labels are mono, uppercase, 0.16em tracking, 10–12px.
- Surfaces are translucent dark panels with a 1px white hairline at 8–12% and an inset top highlight.
- Pills (999px) for every button and the nav; 20–24px radius for cards; 10px for thumbnails.

---

## 2. Colour tokens

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0a0a0f` | Body background, hero stage |
| `--bg-deep` | `#0c0d12` | Alt deep background |
| `--bg-glow` | `radial-gradient(circle, #342138 0, #000 100%)` sized `100% 100vh`, `background-attachment: fixed`, over a 400px noise tile | Page canvas behind every section after the hero |
| `--surface` | `#111118` | Raised panels |
| `--surface-2` | `#15151e` | Second-level panels |
| `--card` | `#0d0d13` + `linear-gradient(155deg, rgba(255,255,255,.027), transparent 65%)` | Pricing card |
| `--fg` | `#f4f4f0` | Primary text (warm cream, not white) |
| `--fg-75` | `rgba(244,244,240,.75)` | Nav links, secondary text |
| `--muted` | `#8a8a96` | Muted text |
| `--muted-2` | `#92929e` | Pricing descriptions, small print |
| `--faint` | `#55555f` | Disabled / tertiary |
| `--accent` | `#7c5cff` | Buttons, links, primary accent |
| `--accent-hover` | `#8d71ff` | Source button hover (not used for fills in the rebuild) |
| `--accent-fill` | `#6a4be6` | Rebuild only: button fill under small cream text, 5.06:1 |
| `--accent-fill-hover` | `#6f50f2` | Rebuild only: button hover, 4.64:1 |
| `--accent-text` | `#8b6cff` | Accent words in headlines, large violet type |
| `--accent-soft` | `#b095ff` | Check icons, small accent glyphs |
| `--accent-pale` | `#e1d3ff` on `#321859` text | "Best value" pill |
| `--line` | `rgba(255,255,255,.08)` | Hairlines, nav border |
| `--line-strong` | `rgba(255,255,255,.125)` | Card borders |
| `--featured-border` | `#b59aff` | Featured pricing card |
| `--featured-bg` | `radial-gradient(at 90% 0, rgba(176,145,255,.22), transparent 60%), linear-gradient(155deg, #312047, #161021 70%)` | Featured pricing card |
| `--review-card` | `linear-gradient(135deg, rgba(40,30,50,.93), rgba(23,19,29,.937))`, border `rgba(197,161,235,.14)` | Testimonial card |
| `--review-text` | `#ded4e7` / name `#f4eef8` / handle `#ad9cbb` | Testimonial text |
| `--terminal-bg` | `#111217` body, `#292a31` toolbar, `#17181d` frame | Terminal mock |
| `--terminal-green` | `#72e6a1` | Terminal user |
| `--terminal-blue` | `#8c9eff` | Terminal path |
| `--compare-line` | `#c471e1` | Before/after divider |

Card outline tints used on thumbnails in the category grid (1px outline, cycled by nth-child):
`#d09df2`, `#9df2eb`, `#f5e2a4`, `#9dcaf2`, `#f29dcc`.

Contrast (measured): `--fg` on `--bg` ≈ 18:1. `--muted-2` on `--card` ≈ 6.3:1.

Two source values fail WCAG AA for small text and are changed in the rebuild:

| Pair | Source | Rebuild |
|---|---|---|
| Cream label on button fill (13–14px) | `#7c5cff`, 3.94:1 | `--accent-fill` `#6a4be6`, 5.06:1 (hover 4.64:1) |
| Plan edition label on card (9px) | `#777682`, 4.33:1 | `#84838f`, 5.19:1 |

`--accent` `#7c5cff` is still used where no small text sits on it (brand mark, glows).

---

## 3. Typography

Four families, each with one job.

| Role | Source face | Rebuild substitute | Used for |
|---|---|---|---|
| Display serif | STK Bureau Serif Book (licensed) | **Source Serif 4**, 400 | All headlines, footer title, serif body lines |
| Accent serif ("script" token) | Bethany Elingston (licensed) | **Instrument Serif**, 400 | Violet emphasis words, the big question line |
| Technical sans | PP Supply Sans (licensed) | **Space Grotesk**, 400–700 | Nav, body copy under headlines, footer links |
| Mono | PP Supply Mono (licensed) | **DM Mono**, 400/500 | Kickers, step labels, terminal, legal row |
| UI sans | Bricolage Grotesque (open) | **Bricolage Grotesque**, 300–700 | Pricing cards and pricing heading, primary buttons |
| System | Arial/Helvetica | same | Testimonial card body |

### Scale (fluid, all `clamp`)

| Token | Value | Used for |
|---|---|---|
| `--type-hero` | `clamp(2.4rem, 7vw, 7rem)`, lh 0.94, ls −0.02em | Hero H1 (100.8px at 1440) |
| `--type-title` | `clamp(36px, 5.1vw, 68px)`, lh 1.08, ls 0 | Section titles, step titles |
| `--type-section` | `clamp(32px, 4.2vw, 56px)` | Secondary section titles |
| `--type-compact` | `clamp(26px, 2.85vw, 38px)` | Slide headings, CTA box title |
| `--type-card` | `clamp(22px, 2vw, 28px)` | Card titles |
| `--type-body` | `clamp(15px, 1.25vw, 18px)`, lh 1.55 | Copy under headlines |
| `--type-label` | `clamp(10px, .85vw, 12px)`, lh 1.5, ls 0.16em, uppercase | Kickers and labels |
| question line | `clamp(42px, 7vw, 94px)`, lh 0.82 | Accent-serif question |
| accent word | `1.08em` of its headline | Violet word inside a headline |
| hero sub | `clamp(1rem, 1.6vw, 1.6rem)`, opacity .92 | Line under hero H1 |
| orb title | `clamp(2.25rem, 4vw, 4.4rem)`, lh 0.94, ls −0.055em | "Library" title |
| reviews title | `clamp(34px, 4.5vw, 64px)`, lh 1.12, ls −0.045em | Testimonials title |

Pricing card type (fixed px): name 24/600/−0.04em · price 54/600/−0.055em · description
13 · feature 13/1.6 · small print 11 · edition label 9 with 0.12em tracking.

Headlines use `text-wrap: balance`. Body never exceeds ~46ch.

---

## 4. Spacing, radius, elevation

**Spacing** is viewport-relative rather than a fixed step scale: section padding is
expressed in `vh`/`vw` (`9vh 7vw 22vh`, `clamp(60px, 12vh, 108px)`), component padding in px.
Recurring component values: 8, 12, 15, 16, 20, 22, 24, 25, 26, 36, 48, 52.

| Radius | Value | Used for |
|---|---|---|
| pill | `999px` | Nav, all buttons, badges, locale switcher |
| card-lg | `24px` | Pricing cards |
| card | `20–22px` | Testimonial cards, custom-work box, footer card (`clamp(22px, 2vw, 30px)`) |
| panel | `12px` | Value box inside pricing card |
| thumb | `10px` | Hero tiles, category cards (inner 6px) |
| browser | `7px` | Mini browser frames |

| Elevation | Value |
|---|---|
| nav | `0 10px 30px rgba(0,0,0,.18)`; scrolled: `0 10px 32px -12px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.04)` |
| card | `inset 0 1px 0 rgba(255,255,255,.04)` (no drop shadow) |
| featured card | `0 0 0 1px rgba(181,154,255,.333), 0 16px 65px rgba(148,92,255,.208), inset 0 1px 0 rgba(228,214,255,.376)` |
| primary button | `0 6px 22px rgba(124,92,255,.22)` |
| review card | `0 12px 28px rgba(0,0,0,.14), inset 0 1px 0 rgba(255,255,255,.02)` |
| footer card | `0 30px 80px -40px rgba(0,0,0,.9)` |

Glass: `backdrop-filter: blur(20px)` on the nav (28px + `saturate(140%)` once scrolled),
`blur(18px)` on the footer card, `blur(10–12px)` on small pills.

---

## 5. Layout

- Content max-width **1120px** for pricing and reviews (1088px for the review viewport), **1180px** for the comparison section, **1360px** for the footer card.
- Text is centred in most sections; two sections use a left-anchored caption with the visual on the right (step 3 and the library sphere).
- No traditional grid system — each section is a full-viewport stage.

### Page map at 1440×900

| # | Section | Height | Behaviour |
|---|---|---|---|
| 0 | Floating nav | 52px pill, `top: 20px` | Fixed, centred, hides on scroll down / shows on scroll up |
| 1 | Hero wall | `460svh` (sticky 100svh stage) | 9-column curved wall of 16:10 thumbnails drifts; vignette fades in; H1 + sub + CTA appear near the end (on phones they show from the start) |
| — | Exit fade | `24svh` | Gradient from `#07070a` to transparent |
| 2 | Question | `585vh` (sticky) | Two-line question pinned top-left / bottom-right in violet with glow; a WebGL scene plays between them |
| 3 | How it works + step 1 | pinned for 6300px | Kicker + title; a deck of thumbnails; step 1 caption; three plan cards deal out in 3D |
| 4 | Step 2 marquee | `78svh` | Step caption on top; a row of 5:3 cards on a −5° tilted track that slides with scroll |
| 5 | Step 3 horizontal | pinned for 5400px, track `300%` wide | Slide A: caption + floating tool tiles left, terminal mock right. Slide B: "done" caption + apply button, preview frame right |
| — | Gap | `220svh` | The preview frame travels into the next section while a fixed caption fades in |
| 6 | Library sphere | `340svh` (sticky) | Caption left (max 31vw); sphere of thumbnails in the right 76%, rotating with scroll |
| 7 | Savings comparison | `min-height: 100vh`, padding `9vh 7vw 22vh` | Centred title + line; a desktop-monitor frame containing a draggable before/after slider (starts at 20%) |
| 8 | Card stack transition | `100vh` | Fan of thumbnail cards in perspective |
| 9 | Category grid | ~1000px | Centred title with violet second line; 3×3 grid of 16:9 cards, 36px gap, label under each |
| 10 | Card stack transition | `100vh` | Second fan |
| 11 | Pricing | ~1240px | Kicker, title, intro, 3 cards (22px gap), custom-work box |
| 12 | Testimonials | 872px | Title, note, 3 auto-scrolling columns inside a 535px masked viewport |
| 13 | Footer | 494px | Glass card over a glowing horizon arc; outlined wordmark bleeding off the bottom |

---

## 6. Components

### 6.1 Floating nav

Pill, `min-height: 52px`, padding `8px 12px 8px 24px`, gap `clamp(18px, 3vw, 36px)`,
background `rgba(17,17,24,.7)`, border `--line`, blur 20px, width `max-content`.

- Brand: technical sans, 13–14px, weight 500, tracking 0.16em, uppercase, followed by a small accent-coloured glyph (0.76em).
- Links: 13.5px/500, `--fg-75`; hover and current page → `--fg`. Gap 26px.
- Actions (gap 16px): text link, locale pill (32px tall, 10.5px/600 mono-style caps, 0.16em, border `--line`, background `rgba(255,255,255,.02)`), primary button (36px tall, 13px).

| State | Behaviour |
|---|---|
| Top of page | 70% opacity background |
| Scrolled | Background `rgba(10,10,16,.9)`, stronger shadow, border 10% |
| Scroll down | Translates up out of view (0.3s `cubic-bezier(.22,.61,.36,1)`) |
| Scroll up | Returns |
| ≤ 720px | Full width minus 16px, links and actions hidden; keeps brand, primary button (44px tall, 12.5px) and a 44px two-line menu toggle that morphs to an X. Menu is a glass panel below with stacked pill links |

Accessibility: `<nav aria-label="Primary">`, toggle is a `<button>` with `aria-expanded` and a label that swaps between open/close.

### 6.2 Buttons

| Variant | Spec | Use |
|---|---|---|
| Primary | Pill, 48px (36px in nav), 14px/500 UI sans, `--fg` on `--accent-fill` (source: `--accent`) with a top highlight `linear-gradient(rgba(255,255,255,.1), transparent 55%)`, glow shadow. Label may carry a 16px arrow after a thin divider | Checkout, nav CTA |
| Serif CTA | Pill, padding `.75em 1.5em`, `clamp(.85rem, 1.05vw, 1.15rem)`/700 in the display serif, `--accent-fill` background, trailing `→` | Hero, footer newsletter |
| Ghost | Pill, 1px border `rgba(255,255,255,.2)`, transparent, underlined label, 13px | Custom-work box |
| Demo | Rounded 10px, violet gradient `135deg #7253f5 → #6a4be6` (source: `#9b7cff → #7c5cff`), mono label with `↵` | "Apply" action in step 3 |
| Featured | Same footprint as primary but filled with an animated violet texture and wide-tracked uppercase label | Featured plan only |

States: hover → `--accent-fill-hover`, `translateY(-1px)`, a skewed light sweep crosses once
(`linear-gradient(100deg, transparent, rgba(244,244,240,.18), transparent)`), arrow nudges
4px right. Active → `scale(.98)`. Focus-visible → 2px `--accent-soft` outline, 3px offset.
Transition `transform .2s cubic-bezier(.215,.61,.355,1)`.

### 6.3 Hero wall tile

16:10, radius 10px, border `rgba(255,255,255,.1)`. Grid of 9 columns × `14.4vw` with 12px
gap, inside `perspective: 1700px`. Each tile is pushed back and rotated by its distance
from the centre column/row — 3.111° per column, 2.857° per row — so the wall reads as the
inside of a cylinder. A soft sheen (`44%` wide, 9% white) sweeps each tile every 6.5s.

Column count by aspect ratio: 9 (wide) → 7 (`≤ 29/20`) → 5 (`≤ 9/10`) → 3 (`≤ 3/5`,
tile `43.2vw`, gap 8px). On touch devices the 3D transform is dropped (flat grid).

### 6.4 Kicker / step caption

Stack, centred, gap `clamp(10px, 1.2vw, 16px)`:
kicker (`--type-label`, opacity .8) → title (`--type-title`, display serif) → note
(`--type-body`, technical sans, max 40–46ch, opacity .82). Step titles are written as
`NN — Title`.

### 6.5 Plan card

Padding 25px, radius 24px, border `--line-strong`, background `--card`.
Order top to bottom:

1. Topline (min-height 36px): edition label left (`NN / LABEL`, 9px, 0.12em, `#777682`); optional "best value" pill right.
2. Art (176px tall, `perspective: 800px`): 1–3 mini browser frames (76% wide, radius 7px, 17px chrome bar `#22212b` with three 3px dots and a 6px centred title), rotated −3° / −6°+3° / −7°+7°+0°. Lifts 3px on card hover.
3. Name (24/600), description (13px, `--muted-2`).
4. Price row: optional struck-through old price (18px), big price (54/600), unit (11px).
5. Saving row (min-height 34px): optional badge (10px/600, `rgba(152,119,255,.11)` on `#c5b3ff`) + note.
6. Full-width primary button.
7. Value box: padding 15px, radius 12px, 1px border 8.2%, 2% white fill; 13px/500 line + 11px muted line.
8. Feature list: 13px, `#bab8c4`, gap 15px, violet check icon.

Featured variant: border `--featured-border`, `--featured-bg`, triple shadow, lavender
text accents. Grid: 3 columns, 22px gap, max 1120px → 1 column, max 420px, 25px gap at ≤ 768px.

Accessibility: each card is an `<article>` with an `<h3>`; the old price uses `<del>`; art is `aria-hidden`.

### 6.6 Terminal mock

5:3 panel. Toolbar 2.35em tall, `#292a31`, three 0.82em traffic lights, centred title,
"+" tab glyph right. Body padding `1.2em 1.35em`, `#111217` with a faint violet radial at
72% 10%, mono `clamp(.42rem, .8vw, .78rem)`, line-height 1.65. Contents: a command line
(green user, blue path), a bordered welcome box with a label notched into its top border,
a hint line, an input row with a `❯` chevron and a blinking block cursor (1.15s step-end),
a status row, and an unlock line with a bracketed link.

### 6.7 Tool tiles

Five rounded-square tiles (radius 22%, size `clamp(58px, 5.6vw, 88px)`) with a 3-layer
extruded edge, each tilted on its own axes and floating on a 5s alternate loop with a soft
elliptical shadow. A warm peach-to-violet glow sits under the group. Face colours:
`#0d1117`, `#ffffff`, `#d97757`, `#141414`, `#ffffff`.

### 6.8 Before/after comparison

A desktop-monitor frame (max 860px, aspect 1400:1140); the screen area is inset
6.86% / 6.67% and holds two layers. The "before" layer is clipped with
`clip-path: inset(0 calc(100% - var(--compare-pos)) 0 0)`. Divider: 2px `--compare-line`
with glow; handle: 24–40px circle, 85% black, violet border. Drag horizontally; default 20%.
Accessibility: handle is a slider (`role="slider"`, arrow keys move 5%).

### 6.9 Category card

`clamp(180px, 24vw, 340px)` wide, 16:9, 5px padding, radius 10px (image 6px), 1px tinted
outline, background `rgba(255,255,255,.2)`, shadow `0 2px 7px rgba(0,0,0,.8)`. Label sits
*below* the card, left-aligned: `clamp(11px, .95vw, 14px)`. The grid is dimmed with
`filter: brightness(70%)`. 3 columns, 36px gap → 2 columns, 16px gap at ≤ 767px.

### 6.10 Testimonial card and column

Card: padding 24px, radius 20px, `--review-card`. Quote 14px/1.7. Footer row: 42px round
avatar with initials (gradient `145deg #655080 → #30213f`), name 13/600, handle 12px,
platform glyph right-aligned. Hover: lift 4px, border brightens.

Columns: three tracks scroll vertically forever (48s, 57s reversed, 52s; offset start
delays) by translating a duplicated list −50%. The 535px viewport is masked to fade at top
(25%) and bottom (72–98%). Hover or focus within a column pauses it.
≤ 800px: 2 columns. ≤ 520px: 1 column.

### 6.11 Custom-work box

Full-width panel, radius 22px, border 10.6%, background `rgba(10,9,20,.68)`, blur 10px.
Centred: title (`--type-compact`), one serif line, ghost button.

### 6.12 Footer

Glass card (`rgba(14,14,20,.82)`, blur 18px, radius up to 30px, max 1360px) with padding
`clamp(32px, 3.6vw, 52px) clamp(22px, 3.6vw, 56px) 0`.

- Top grid `1.1fr / 1.9fr`, gap `clamp(36px, 6vw, 96px)`: brand block (wordmark, serif title `clamp(1.35rem, 1.8vw, 1.65rem)`, 14px line at 66%, serif CTA, three 17px social icons at 55%) and a 3-column link nav (label 10.5px/600 mono caps at 50%; links 15px/500 at 86%; the email link in `#b9a8ff`).
- Bottom row: border-top hairline, mono 10px/600 caps — copyright left, two text buttons right.
- Behind: a horizon — radial violet glow from below plus a huge ellipse with a 1px lavender top border.
- Below: the wordmark as outlined letters (fill 7%, stroke 50% lavender), masked to fade downward.

≤ 900px: brand block stacks above nav. ≤ 560px: nav becomes 2 columns, third column spans both.

### 6.13 Cookie notice

Bottom-left glass card (≈ 320px, radius 20px): two lines of 12px text with an underlined
policy link, then two equal pills — ghost "decline" and primary "accept".

---

## 7. Motion

Read from the original's own stylesheets and scroll code (GSAP 3 + ScrollTrigger, Lenis),
then matched frame by frame. The rebuild implements all of this in `components/Motion.tsx`,
`components/MoneyScene.tsx` and `components/Sphere.tsx`.

| Pattern | Measured values |
|---|---|
| Smooth scroll | Lenis with default settings (lerp 0.1, smooth wheel), ticked by the GSAP ticker; every scroll event updates ScrollTrigger. Off under reduced motion |
| Loader | ChoirHub's own intro, `components/Loader.tsx`. Landing page only, once per browser session, about 7.4s, with a skip button (or Esc). 40 song posters in a four-strand helix join voice by voice while a violet ring counts to 100 (4.6s); the ring pulses on "All together" (0.9s); it opens as a porthole while the camera flies through onto the hero wall (1.8s). CSS failsafe hides it at 6s if the script never starts; the script ends it at 14s at the latest |
| Nav | Never moves on desktop. At ≤767px it slides away when scrolling down past 160px and returns when scrolling up. Frosted once scrolled |
| Hero wall | Timeline scrubbed 0.5s over the section: wall scale 1 → 0.8 (0–0.58), veil 0 → 1 (0.66–0.86), headline fades in and rises 26px (0.78–0.94; hidden and unfocusable until then). Pointer parallax: x ±26px, y ±16px, rotateY ±5°, rotateX ∓3.5° (quickTo 0.7s/0.9s power3). Phones: headline visible from the start |
| Money scene | WebGL, 585vh. The first 1.6 viewports are the intro: the question fades by 27% of it, the note's mark glows, the note brightens over about 1s, then tumbles away. The rest (p) runs the stages: burning notes with embers (0.02–0.22), "$5,000" (0.24–0.42), shredded ribbons with the next two lines (0.44–0.62), ribbons around "Website" (0.64–0.84), dust and the closing line (0.87–1) |
| Step one | Pinned for 6 viewports; one value h runs 0 → 6 (scrub 0.6). Four cards spread to 14/38/62/86% of the width (0–1) with −15/−7.5/7.5/15° tilt that straightens at 1+0.15i → 2+0.15i, then leave sideways and shrink 20% (3–3.8). Plans become visible at 3.2, rise from 170px down / 380px back / 34° tilt (3.2–3.95), and deal out from the middle card (3.7–4.45 for the last, 3.95–4.7 for the others; ±20° Y, ±4° Z). Headings: intro fades and lifts 46px at 0.9–1.4; step title rises 34px at 3–3.9 and fades at 5.7–6. Below 900px the plans stack in one spot instead |
| Marquee | Track moves from −75% to −50% while the section scrolls from entering to the top |
| Pin chip | When the marquee reaches the top, its centre chip is cloned to a fixed layer at its rotated (−5°) position. In the first 20% of the rail window (starting when the rail is half way up, lasting 5.5 viewports) it grows to full width, straightening; for 20–95% the track moves −66.67% and the clone −200% with it. Phones: the chip "drops" from the marquee into a frame above the slides |
| Horizontal rail | Pinned 5 viewports; three slides (the first is the full-screen chip) |
| Handoff | From the rail's end to 1.4 viewports into the sphere: caption fades in (5–22%) and out (50–62%); the demo preview settles to 77% in place (5–50%), then flies into the sphere's reserved tile (50–68%). The sphere holds that tile facing front until it lands, then eases back into its spin over 650ms |
| Sphere | Turns on its own (~9°/s), slows by 78% under the pointer, drags with a throw that decays. Not pinned on phones |
| Savings | Header and monitor start at 10% opacity, 34–45px low, ±10px aside, scale 0.97; animate in over 0.36s × 1/0.3 with 0.2s stagger when the section is 25% into view. The slider follows scroll from 95% to 20%, plays one sweep (50→64→36→50 over 1.9s) when half visible, and stays wherever it is dragged or moved by keyboard |
| Card tunnels | 27 cards in one cell. First: tilted 55°/30°, cards fly from −1.2H−0.08iH to 3H+(26−i)·0.08H while spinning −130° → 360° (sine.inOut, stagger 0.006). Second: tilted 25°/−50°/25°, from −1.25W−0.07iW to 2.5W+(26−i)·0.07W, rotate 10° → 280° Z and 20° X and rise 100% (power1, stagger 0.005). Each runs from "top center" over 150% (phones: from 80–88%, over 80% for the second) |
| Category cards | Each folds back as it leaves: from its right edge, rotateX −60°, up 45%, back 50px, brightness 70% → 0% (power1.in, scrubbed from entering to leaving) |
| Ambient | Wall-tile sheen 6.5s; tool tiles float ±6px and ±1.4° over 5s with a breathing shadow, tilt toward the pointer (±14° Y, ±10° X, 0.45s) and pause off screen; terminal cursor blinks 1.15s; testimonial columns scroll 48/57/52s and pause on hover, focus or off screen |
| Live previews | Stand-in for the original's looping videos: each thumbnail's shape keeps moving (2.4–4.4s loops) with a slow light pass; paused when its section is off screen |

Reduced motion: no smooth scroll and no loader; pinned stages collapse to one viewport; the
hero headline shows at once; the card tunnels, plan deck and preview handoff are removed;
every ambient loop stops and testimonial columns become scrollable.

## 8. Responsive behaviour (375×812)

Page height drops from ~34,600px to ~23,600px.

- Nav: full-width pill, brand + CTA + toggle.
- Hero: `250svh`; 3-column flat wall; the message is visible from the start over a dark radial scrim.
- Question: same two-corner composition (`top: 22vh; left: 7vw` / `right: 7vw; bottom: 17vh`).
- How it works: still pinned; the deck is centred and smaller.
- Step 2: caption wraps to two lines; marquee cards scale 2.3×.
- Step 3: horizontal scroll is removed — slides stack vertically (`padding: 2rem 1.25rem`, gap 3rem); tiles cluster above the terminal; the apply button is full width.
- Sphere: caption moves to the top, sphere fills the rest; section is one viewport, not pinned.
- Comparison: title wraps to three lines; monitor frame scales to width.
- Category grid: 2 columns, 16px gap (9 items → last one alone).
- Pricing: single column, max 420px, 26px card padding, 180px art.
- Testimonials: one column, 38px title.
- Footer: stacked; nav in 2 columns; bottom row splits to two lines.

Breakpoints in use: 520, 560, 600, 720, 767/768, 800, 900, 1000, plus aspect-ratio queries
for the hero wall.

---

## 9. Rebuild substitutions

| Source | Rebuild |
|---|---|
| Brand name, logo mark, footer wordmark | Placeholder brand "PROMPTFOUNDRY" with its own mark |
| Written copy | Rewritten in original wording, same structure and approximate length |
| STK Bureau Serif / Bethany Elingston / PP Supply Sans + Mono | Source Serif 4 / Instrument Serif / Space Grotesk / DM Mono |
| Template preview images and videos | Generated CSS "poster" thumbnails (gradient + abstract shapes) |
| WebGL money/paper scene (a printed banknote, burning, then shredded receipts) | Own three.js scene with the same staging: a note drawn on a canvas at runtime (no real-currency design), burn shader with embers, shredded ribbons, dust |
| Template preview videos on the wall, cards and plans | Animated CSS posters that keep moving and pause off screen |
| WebGL tool tiles and WebGL sphere | CSS 3D versions with the same float, pointer tilt, spin, hover slow-down and drag |
| Third-party AI tool logos | Neutral glyph tiles in the same face colours |
| Real-estate "before" mock + architectural "after" video | Original generic "before" mock + generated "after" composition |
| Analytics, checkout, locale switching | Not implemented (links are inert anchors) |
| Button fill `#7c5cff` and edition label `#777682` | Darker fill and lighter label so small text passes AA (section 2) |
| Hero message hidden until the end of the scroll | Matches the original again: hidden and unfocusable until 78% of the hero scroll |

---

## 10. Do / Don't

| Do | Don't |
|---|---|
| Keep the chrome monochrome and let thumbnails carry colour | Add a second accent colour |
| Emphasise with the accent serif in violet | Bold or italicise serif headlines |
| Use cream `#f4f4f0` for text | Use pure white for body text |
| Put labels in mono caps with 0.16em tracking | Set labels in the serif |
| Give every card a 1px hairline and inset highlight | Use heavy drop shadows on dark cards |
| Collapse pinned stages under reduced motion | Leave scroll-scrubbed stages pinned with no animation |
