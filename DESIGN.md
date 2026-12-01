---
name: Café & Cacao José Antonio
description: The cupping sheet. Ivory ruled form paper, scored in a catador's pen.
colors:
  paper: "#fbedd0"
  paper-deep: "#f1d1a4"
  sand: "#c4915c"
  ink: "#3a1e0b"
  ink-soft: "#5e3a1f"
  roast: "#6b351b"
  caramel: "#c67527"
  caramel-ink: "#8a4a12"
  pen: "#8a4a12"
  orange: "#fc9a1d"
  yellow: "#f9b234"
  gourmet: "#d21111"
  night: "#2d1508"
  night-deep: "#1a0c04"
typography:
  display-score:
    fontFamily: "Oswald, sans-serif"
    fontSize: "clamp(6.25rem, 22vw, 15.5rem)"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Oswald, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 0.95
  title:
    fontFamily: "Oswald, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1
  annotation:
    fontFamily: "Caveat, cursive"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.15
  body:
    fontFamily: "Alegreya Sans, ui-sans-serif, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "lnum"
  body-lead:
    fontFamily: "Alegreya Sans, ui-sans-serif, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Oswald, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.16em"
  action:
    fontFamily: "Oswald, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.12em"
  price:
    fontFamily: "Oswald, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum, lnum"
rounded:
  none: "0px"
  dot: "9999px"
spacing:
  cell-x-sm: "16px"
  cell-x: "24px"
  cell-x-lg: "32px"
  row-y: "16px"
  row-y-lg: "20px"
  sheet-gap-sm: "40px"
  sheet-gap: "56px"
  band-y: "80px"
  container: "90rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.roast}"
    textColor: "{colors.paper}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-barista:
    backgroundColor: "transparent"
    textColor: "{colors.caramel-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-barista-hover:
    backgroundColor: "{colors.caramel-ink}"
    textColor: "{colors.paper}"
  button-night-outline:
    backgroundColor: "transparent"
    textColor: "{colors.yellow}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-night-outline-hover:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.night}"
  segmented-option:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 10px"
  segmented-option-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  input-ruled:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 4px"
    height: "44px"
  field-label:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  sheet-night:
    backgroundColor: "{colors.night}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
---

# Design System: Café & Cacao José Antonio

## Overview

**Creative North Star: "The Cupping Sheet"**

Every surface is a ficha de cata: a printed form on ivory paper, ruled in espresso hairlines, with field labels set into the corners of its cells and values written into them. The printed parts of the form speak in Oswald capitals (the JOSÉ voice); whatever the catador adds by hand speaks in Caveat (the Antonio voice) and in a caramel-ink pen stroke. Body copy is Alegreya Sans, warm and humanist, set in ink-soft on paper. The grandfather engraving sits in a square yellow cell at the sheet's top-left as its seal.

The page is a stack of sheets, not a stack of cards. Each sheet is a 2px ink-bordered rectangle with square corners, divided internally by 1px rules into rows and columns. Density is that of a real form: rows are tight (16 to 20px vertical), every value has a label, numbers are tabular. Preparation content moves onto a dark espresso sheet (night) that inverts the same grammar: paper-tinted hairlines, yellow for the hand.

Ornament is restricted to the pen. Circles drawn around a chosen row, a check on add, a margin arrow, a wavy underline, hatched ticks filling a 1 to 10 scale. Nothing else decorates: no gradients, no shadows, no rounded cards, no icon fonts. Photography is real (the grandfather, the shop, the bags) and sits inside ruled frames like photos clipped to a form.

**Key Characteristics:**
- Ivory paper, espresso ink, square corners everywhere.
- Sheets bounded by a 2px ink border, subdivided by 1px ink rules at 75% opacity.
- Field labels (Oswald 500, small spaced caps) name every value cell.
- Two voices: printed Oswald capitals and handwritten Caveat annotations.
- The catador's pen (caramel-ink SVG strokes) is the only ornament and the main feedback channel.
- Dark espresso sheets for preparation and instructional content.

## Colors

A narrow, owner-pinned palette of roasted browns on ivory, with yellow and orange reserved for the logo's own accents and for focus.

### Primary
- **Espresso Ink** (ink): All primary text, sheet borders, rules, the primary button fill, checked segmented options, and the cart count badge.
- **Roasted Brown** (roast): The logo brown. The JOSÉ wordmark and the 85 score on paper; the hover fill of every ink button.

### Secondary
- **Pen Caramel-Ink** (caramel-ink / pen): The catador's pen. Every hand-drawn stroke, every Caveat annotation on paper, the tick-scale hatching, and the "ask the barista" outline action. It is the readable, darkened sibling of brand caramel.
- **Brand Caramel** (caramel): The pinned brand caramel orange. Defined but not used on paper text in phase 1; it does not hold text contrast on ivory. Use only for large fills or illustration, never for body or label text.

### Tertiary
- **Logo Yellow** (yellow): Ground of the grandfather seal; the pen's color on dark surfaces (Caveat lines, active recipe tab, step numbers, the night outline button); the check stroke inside the ink button; text selection.
- **JOSÉ Orange** (orange): The focus ring (3px outline, 3px offset) and the JOSÉ wordmark on the dark footer. Never body text on paper.
- **Gourmet Red** (gourmet): Gourmet bag swatch, error text, the destructive hover on "Quitar", and the closed state dot. Never decorative.

### Neutral
- **Ivory Paper** (paper): The page and every sheet's ground. Text color on dark surfaces.
- **Cream Paper** (paper-deep): Shaded cells: the founder photo cell, today's row in the hours table, hover fill on paper-ground controls, the cart footer.
- **Sand** (sand): The unknown/loading state dot only.
- **Ink Soft** (ink-soft): Body copy, secondary metadata, field labels, inactive nav.
- **Coffee Black** (night): Preparation sheets, the prototype notice band, theme-color.
- **Deep Coffee** (night-deep): The footer and the dialog backdrop (at 60%).

Rule lines are derived, not separate tokens: `--rule` is ink at 75% (row and column dividers), `--rule-faint` is ink at 22%. On night, rules are paper at 30 to 35%.

### Named Rules
**The Owner's Palette Rule.** Every color comes from the logo, the bags, or the owner's palette above. Off-palette hues (neon, cool greys, blues) are off-brand.

**The Pen Is Caramel-Ink Rule.** Handwriting on paper is caramel-ink; on night it is yellow. Printed text is never pen-colored, and pen strokes are never ink.

**The Red Is The Gourmet Bag Rule.** Gourmet red marks the Gourmet line, errors, and closed. It is never an accent for emphasis or a CTA.

## Typography

**Display Font:** Oswald (500, 700), the JOSÉ voice
**Script Font:** Caveat (600, 700), the Antonio voice and the pen
**Body Font:** Alegreya Sans (400, 500, 700)

**Character:** A condensed, printed-form capital face against a quick marker hand, over a warm humanist sans. The pairing is the logo's own: heavy JOSÉ, script Antonio.

### Hierarchy
- **Display Score** (Oswald 700, clamp(6.25rem, 22vw, 15.5rem), 0.82, -0.03em, roast): The cupping score. One per surface, the sheet's headline number.
- **Headline** (Oswald 700, 2.6rem mobile to 3.6rem at sm, 0.95): Section headings. A Caveat phrase may complete the line in caramel-ink (paper) or yellow (night): "Del abuelo *al nieto*".
- **Title** (Oswald 700, 1.6 to 1.85rem, 1): Product row names, drawer heading, "Perfil en taza".
- **Sub-title** (Oswald 700, 1.05 to 1.2rem, uppercase, 0.04 to 0.06em): Column heads such as Horario, Dirección, profile line names.
- **Annotation** (Caveat 700, 1.2 to 1.9rem, tight leading, caramel-ink): Margin notes, captions, "hoy", empty states, the slogan. Short phrases only.
- **Body** (Alegreya Sans 400, 1.0625rem, 1.55): Default copy. Lead paragraphs at 1.12rem, relaxed leading, 52 to 62ch max.
- **Label** (Oswald 500, 0.8125rem, 0.16em, uppercase, ink-soft): Field labels and legends.
- **Action** (Oswald 500, 0.9 to 1rem, 0.12em, uppercase): Buttons, nav links, segmented options (0.8rem, 0.1em).
- **Price** (Oswald 700, 1.1 to 1.6rem, tabular lining figures): Prices and subtotals, right-aligned.

### Named Rules
**The Two Voices Rule.** Oswald is what the form prints; Caveat is what the catador writes on it. Caveat never sets a full heading, a button, a label, or a paragraph; it annotates.

**The Tabular Figures Rule.** Prices, quantities, scores, and hours use tabular lining numerals so columns of values align like a filled-in form.

## Layout

A single centered column, max 90rem, with 12px side padding on mobile and 32px from sm. Inside it, content is a vertical stack of sheets separated by 40px (mobile) or 56px (sm+). Each sheet is a grid of ruled cells: a header strip (field label left, value or status right), then columns divided by a 1px ink rule. Two-column splits use a fixed narrow label/visual column (22 to 26rem) beside a fluid column at lg; below lg the columns stack and the vertical rule becomes a horizontal one.

Cells pad 16px horizontally on mobile, 24px at sm, 32px for prose-heavy cells. List rows are 16px vertical (20px at lg) separated by bottom rules. Key/value lists use a fixed label column (4.5rem for scales, 9.5 to 12rem for facts). Full-bleed night bands carry 56 to 80px vertical padding and hold a sheet inside the same 90rem container. The header is sticky, paper at 95% with a 2px ink bottom rule; anchor scrolling offsets 5rem for it.

Breakpoints are Tailwind defaults: sm 640px, md 768px, lg 1024px, xl 1280px.

## Elevation & Depth

Flat. No box shadows anywhere. Depth is a property of paper: a sheet is a bordered rectangle on the same ivory, a shaded cell is cream (paper-deep), and a dark sheet is a different stock (night). The only overlay, the order drawer, is a full-height paper panel with a 2px ink left border over a night-deep backdrop at 60%.

### Named Rules
**The Paper Has No Shadow Rule.** Separation comes from rules, borders, and paper tone, never from shadow or blur. The header's 2px backdrop blur exists only to keep scrolled text legible under 95% paper.

## Shapes

Square corners throughout (0px). Borders come in three weights: 2px solid ink for a sheet's boundary, the header, buttons, the seal and the drawer edge; 1px ink at 70 to 75% for internal rules, image frames, segmented controls and grid cells; 1px ink at 40% for tick-scale boxes. Grids of choices (cacao flavors, recipe parameters) are drawn as tables: left and top border on the container, right and bottom on each cell. The only round shape is the 10px open-status dot. The pen strokes are the only curves, and they are deliberately imperfect.

## Components

### Buttons
Printed-form stamps: square, bordered, uppercase Oswald.
- **Shape:** square (0px), 2px border, min height 44px (48px for the drawer submit), 16px horizontal padding.
- **Primary:** ink fill, paper text, ink border. Used for Agregar, Cómo llegar, and the order submit.
- **Hover / Focus / Active:** fill shifts to roast; focus is the global 3px orange outline at 3px offset; primary nudges down 1px when pressed.
- **Outline:** transparent with ink border and ink text; hover inverts to ink fill (header Pedido) or shades to paper-deep (secondary links beside a primary).
- **Barista:** caramel-ink border and text, inverting to caramel-ink fill on hover. Reserved for "Pregúntale al barista" on paper; on night the same action uses yellow, inverting to yellow fill with night text.
- **Text actions:** Oswald uppercase links with a 40% ink underline at 0.3em offset that darkens on hover.
- **Feedback:** adding to the order swaps the label (Agregar to Agregado) and draws a yellow pen check inside the button; the row's name gets a pen circle.

### Segmented Choice
- **Style:** a 1px ink/70 bordered strip of label options (Oswald 0.8rem uppercase), radios visually hidden.
- **State:** checked option fills ink with paper text; keyboard focus shows the orange outline on the option.

### Sheets / Containers
- **Corner Style:** square.
- **Background:** paper; cells may be paper-deep; preparation sheets are night with a 2px paper/30 border.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 2px ink outside, 1px ink/75 rules inside.
- **Internal Padding:** 16 / 24 / 32px by breakpoint and content weight.
- **Header strip:** field label at left, a printed value or status at right, ruled below.

### Inputs / Fields
- **Style:** a ruled line, not a box: transparent ground, 2px ink bottom border, 4px horizontal padding, min height 44px, body type. The field label sits above as a legend.
- **Focus:** the bottom rule turns orange.
- **Error:** message in gourmet red under the line, linked by aria-describedby; the field takes focus.
- **Radios:** native radios tinted roast, labels in body type.

### Navigation
- **Style:** Oswald 500, 0.9rem uppercase at 0.14em, ink-soft to ink on hover, no underline. Visible from lg; below lg only the seal and the order button remain.
- **Order button:** outline button with an ink count badge in tabular figures.
- **Tabs (on night):** vertical list at lg separated by paper/30 rules; selected tab is yellow text; below lg tabs become a horizontal scroller of bordered cells, the selected one paper-filled with night text. Arrow keys move selection.

### Product Row (signature)
The order line of the sheet. Grid: bag thumbnail (52 to 60px wide, framed 1px ink/70), name (Title) with roast and weight in body, price (Price token) right-aligned, then the grind segmented choice and the primary Agregar button. Rows are separated by rules, not cards. On add, the pen circles the name and checks the button.

### Field Label & Key/Value List (signature)
Every value on the sheet has a field label. Facts render as a definition list: fixed label column, value in Oswald 500 at 1.2rem, each pair on its own ruled row.

### Tick Scale (signature)
A printed row of ten 14px boxes (1px ink at 40%) where scored boxes carry a double hatched pen stroke in caramel-ink, followed by the value in Caveat. Static by design so the reading needs no script or motion.

### The Catador's Pen (signature)
SVG strokes, 2.4 width, round caps and joins, in pen color, that draw themselves via stroke-dashoffset: 620ms on state change, 900ms with a 350ms delay for marks that belong to the sheet at rest, both on cubic-bezier(0.16, 1, 0.3, 1). Vocabulary: circle (selection, the score), check (confirmation), arrow (margin note), underline (emphasis on one word of a headline), hatch (scale ticks), hand-drawn minus and plus (quantity steppers). Reduced motion shows strokes fully drawn.

### Order Drawer
A native dialog anchored right, full height, max 28rem, paper with a 2px ink left border. Ruled header with Title and a text Cerrar, ruled line items with a bordered quantity stepper using pen minus/plus glyphs, a paper-deep footer with the Subtotal label, the price, and a full-width primary submit. Empty state is a Caveat line.

## Do's and Don'ts

### Do:
- **Do** build every new surface (checkout, admin, chat) as a sheet: 2px ink boundary, 1px rules, field labels on every value, square corners.
- **Do** use the pen for feedback: circle a selection, check a confirmation, hatch a score. Respect reduced motion by showing the finished stroke.
- **Do** keep printed text in Oswald or Alegreya Sans and reserve Caveat for short handwritten annotations.
- **Do** set prices, quantities, scores and times in tabular lining figures, right-aligned in their column.
- **Do** move instructional or long-form how-to content onto a night sheet, with paper/30 rules and yellow for the hand.
- **Do** keep touch targets at 44px minimum and the 3px orange focus ring on every interactive element.

### Don't:
- **Don't** round corners or add box shadows to sheets, cells, buttons or inputs.
- **Don't** introduce ornament other than the pen: no gradients, decorative icons, icon fonts, or glyph bullets.
- **Don't** use field labels as decorative eyebrows above headlines; a label always names the value or cell beside it.
- **Don't** set text in brand caramel or orange on paper; use caramel-ink for the hand and ink for print.
- **Don't** use gourmet red for emphasis or calls to action.
- **Don't** introduce colors outside the owner's palette.
