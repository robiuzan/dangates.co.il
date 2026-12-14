# Design system — "Paper Gate" (the build spec)

The spec every phase of the redesign implements (backlog N38, Sprint 11,
[ADR 0007](decisions/0007-image-presentation-and-redesign.md)). Owner: the `visual-designer` agent
writes it, `rtl-frontend-engineer` builds it, `visual-qa-reviewer` judges the result from
screenshots. It is a **spec, not a description**: until a component is rebuilt, the code still shows
the pre-redesign look and the spec is the contract. Where this file and the code disagree after the
build, fix the code — or amend this file in the same change.

**Authority.** The owner's decisions D1–D6 (ADR 0007) are fixed and never re-opened here. Business
facts come from the roster and `lib/site-config.ts` (CLAUDE.md golden rules 1, 2, 6). Not one visible
word changes: every string below is an existing identifier (§9), and `scripts/audit/copy-freeze.mjs`
proves it.

**Build status (as of 2026-12-14).** Built through Phase 4 on the branch `redesign` (commits in §12),
Phase 5 in `a712e25` + `e2506fb`; **live since the 2026-12-14 deploy** at `e2506fb` (merged into `main`). Where the code and this file differ
in a small way the code wins and §4–§7 are amended in the same change (for example §4.10, §4.13, §4.14).
The owner's open decisions are in [owner-actions.md](owner-actions.md) §6; the grey scrim behind the logo
on 8 renderings is **left as it is** by the owner's choice of 2026-12-14 (§1 principles and the logo
corner rule stand).

| #   | Decision                              | What it means for the look                                                                                     |
| --- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| D1  | Flatter, more images, more flattering | No shadows; pictures lead the cards; one picture per section where a section has a slot for it                 |
| D2  | Whole-site look, homepage first       | §5 is built first; §6 follows page type by page type                                                           |
| D3  | Free hand on image presentation       | Aside figures, swipe rows, click-to-enlarge as a plain link; the logo mark stays whole and uncovered           |
| D4  | Light and airy                        | Warm off-white ground, navy text, red only as an accent, one dark band (Process) and one dark panel (FinalCta) |
| D5  | People in the hero                    | One man, one small picture (hero C); the large hero picture shows a gate only                                  |
| D6  | City pictures on city cards           | On `/איזורי-שירות/` only — each card shows that city's own `main`                                              |

**Measured baseline (as of 2026-12-14).** The container is `max-w-6xl` (1152 px box, 1088 px of
content at `lg` and up; 960 at 1024; 720 at 768; 358 at 390). `content/images/manifest.json` holds 78
approved entries; 57 carry a 480 px `thumb` (sum 1,252,432 B, mean 21.5 KB, largest 39.5 KB) — 47 at the spec
write-up, 10 gallery thumbnails added in Phase 4. The
per-page image cap is `maxPageImageBytes` 921 600 B. Numbers in §7 are computed from those thumb
sizes; they come from a script, not from memory — re-run before quoting (golden rule 11).

---

## 1. Principles

1. **Flat.** No `shadow-*` anywhere. Separation is a 1 px `hairline`, a tone change (`paper` →
   `paper-2`) or whitespace. The only filled dark surfaces are the Process band and the FinalCta
   panel.
2. **Light and airy (D4).** `paper` is the ground; body text is `ink-soft`; headings are navy
   (`secondary-900`). Red is an accent: the call pill on paper, the 44×2 px bar under a heading,
   eyebrows, the footer's 3 px top rule, link hover. Gold is the call pill **on navy only**.
3. **Pictures in their natural shape.** 4:3 or 3:2 exactly as the file is. Never `object-cover`, never
   a crop box, never `aspect-*` on an `<img>` (D3 allows crops; this design does not need one).
4. **The logo corner is sacred.** Every picture carries the logo in its **physical bottom-right**
   corner. In RTL that is the **bottom-start** corner. Nothing — chip, arrow, caption, gradient,
   badge, neighbouring element — overlaps it. A card overlay may sit only top-start, top-end or
   bottom-end, or outside the picture. Hover zoom pins its origin to that corner (§2.4 `.card-img`).
5. **Text first on phones.** On a 390 px screen the H1, the answer and the call button come before
   any content image. Pictures follow the text in the DOM, on every page.
6. **Answer first after the H1.** Inner pages keep the answer block as the first block under the
   header band; a figure never sits between the H1 and the answer.
7. **Server components only.** The client count stays 5 (`LeadForm`, `MobileMenu`, `Reveal`,
   `DesktopNav`, `EngagementEvents`). Every device in §8 is CSS or native HTML. A new client file is
   a design defect.
8. **Copy freeze.** No new visible string (§9). A layout that needs a word is a layout to redraw.
9. **One eager image per page**, and it is the first content `<img>` in DOM order (§7.4). Everything
   else is lazy.
10. **Frozen dimensions.** Header `h-16`, `MobileCtaBar` 53 px, `top-24`, `--live-sticky-offset`
    69 px, `scroll-mt-24` (§3.5). Colour and shadow change; these sizes do not.
11. **Every element ships twice** (HTML and the RSC `index.txt`) on 49 pages. A new wrapper `<div>`
    is priced in `outBytes`; prefer a class on an existing element.
12. **Mobile first.** Recipes start at 390 px; `sm` 640, `md` 768, `lg` 1024 are the only
    breakpoints (`xl` is unused: the container stops at 1152).

---

## 2. Tokens

### 2.1 `@theme` additions (exact)

Add to the existing `@theme` block of `app/globals.css`, after the WhatsApp tokens. 6-digit lowercase
hex only — `scripts/audit/a11y.mjs` reads `--color-<name>: #xxxxxx` with the regex
`@theme\s*{([\s\S]*?)}`, which **stops at the first `}`**: put no brace inside the block (not even in
a comment) and no nested rule.

```css
/* Paper Gate surfaces and ink (docs/design-system.md §2). Contrast is measured in a11y.mjs. */
--color-paper: #faf8f4;
--color-paper-2: #f1eee8;
--color-hairline: #e3ddd3;
--color-ink-soft: #424757;
--color-ink-mute: #5b6070;
```

Utilities: `bg-paper`, `bg-paper-2`, `border-hairline`, `divide-hairline`, `text-ink-soft`,
`text-ink-mute`, `placeholder:text-ink-mute`.

**Contrast (WCAG 2.x relative luminance, computed 2026-12-14 with the formula in `a11y.mjs`):**

| Foreground → background                      | Ratio | Verdict                                                                               |
| -------------------------------------------- | ----: | ------------------------------------------------------------------------------------- |
| `ink-soft` on `paper`                        |  8.72 | body text, AA and AAA                                                                 |
| `ink-soft` on `paper-2`                      |  7.99 | body text                                                                             |
| `ink-soft` on white (form card)              |  9.25 | body text                                                                             |
| `ink-mute` on `paper`                        |  5.91 | captions, small text, placeholders, **input border (≥ 3:1)**                          |
| `ink-mute` on `paper-2`                      |  5.41 | captions on a band                                                                    |
| `ink-mute` on white                          |  6.27 | input border and placeholder on the form card                                         |
| `secondary-900` (navy) on `paper`            | 15.03 | headings                                                                              |
| `secondary-900` on `paper-2`                 | 13.77 | headings on a band                                                                    |
| `primary` (`#b6070c`) on `paper`             |  6.55 | outline button text, link hover                                                       |
| `primary` on `paper-2`                       |  6.00 | outline button on a band                                                              |
| `primary-700` on `paper`                     |  8.44 | eyebrows, check icons, flat links                                                     |
| `primary-700` on `paper-2`                   |  7.73 | eyebrows on a band                                                                    |
| white on `primary`                           |  6.94 | red call pill                                                                         |
| white on `primary-700`                       |  8.95 | red call pill, hover                                                                  |
| white on `secondary-900`                     | 15.94 | text on the navy band / panel                                                         |
| `accent` (gold) on `secondary-900`           | 11.37 | eyebrow and numerals on navy                                                          |
| `secondary-200` on `secondary-900`           |  8.81 | body text on navy                                                                     |
| `secondary-300` on `secondary-900`           |  6.02 | the lowest tone allowed as text on navy                                               |
| `accent-foreground` on `accent`              |  9.70 | gold call pill                                                                        |
| `accent-foreground` on `accent-500`          |  6.79 | gold call pill, hover                                                                 |
| `secondary` (`#3d55ad`) on `paper`           |  6.38 | links, focus ring                                                                     |
| `secondary` on `paper-2`                     |  5.85 | links on a band                                                                       |
| `whatsapp` on `paper`                        |  5.11 | WhatsApp outline text                                                                 |
| `whatsapp` on `paper-2`                      |  4.68 | WhatsApp outline text on a band (passes 4.5; do not go lighter)                       |
| white on `whatsapp`                          |  5.42 | filled WhatsApp, sticky bar (hover token 6.63)                                        |
| `accent-600` on `paper`                      |  4.64 | passes, but only at body size — **not used** (see below)                              |
| `accent-600` on `paper-2`                    |  4.25 | **fails** — every `text-accent-600` becomes `text-primary-700`                        |
| `hairline` on `paper`                        |  1.27 | decorative only; **never** an input border or the only cue of a state (1.35 on white) |
| gold on `paper`                              |  1.32 | **never**: gold is never text on paper                                                |
| `primary` on `secondary-900`                 |  2.30 | **never**: red is never text on navy                                                  |
| `secondary` ring directly on `secondary-900` |  ≈2.3 | **fails** — on navy the ring is white (§4.1)                                          |

### 2.2 Roles of the existing tokens

| Token                                       | Role in Paper Gate                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `secondary-900` `#172040`                   | Headings, the Process band, the FinalCta panel, button text on a white ghost hover                 |
| `secondary-200` `#b3c0e6`                   | Body text on navy                                                                                  |
| `secondary` `#3d55ad`                       | Links on paper, the focus ring, input focus border                                                 |
| `secondary-50/100`                          | Callout `note` tint (`secondary-50`); nothing else                                                 |
| `primary` `#b6070c`                         | The red call pill, outline button border, the 44×2 px bar, footer rule, filled sticky call anchor  |
| `primary-700`                               | Eyebrows, check icons, flat inline emphasis — the AA-safe red as text                              |
| `primary-50`                                | Callout `warn` tint                                                                                |
| `accent` `#ffd700` + `accent-foreground`    | Call pill on navy only; the numerals and eyebrow on navy                                           |
| `accent-500`                                | Gold hover (the AA-safe hover token the audit already names)                                       |
| `accent-600…900`                            | Retired as text on paper. Keep the tokens (other fleet code reads them); stop using them in markup |
| `whatsapp`, `whatsapp-hover`, `-foreground` | WhatsApp outline (text and border), filled WhatsApp, the sticky bar                                |
| `--font-sans`, `--font-heading` (Rubik)     | Unchanged. Rubik is a variable font here, so weights 400–700 are free; no second font              |
| `--radius-xl` 14 px, `--radius-2xl` 20 px   | These **are** the card (14) and panel (20) radii — use `rounded-xl` / `rounded-2xl`, no new tokens |
| `:root --live-*` and `--live-sticky-offset` | **Byte-locked** (CLAUDE.md §14). Outside `@theme` on purpose. Never touched                        |

### 2.3 Sweep: old class → new class

The redesign touches every file that carries these. `rtl-lint.mjs` (`bannedUtilities 0`,
`hexLiterals 0`) must stay at 0; the contrast pairs in §10 cover what the sweep produces.

| Old                                               | New                                                                                                                          |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `bg-white` (page, sections, header)               | `bg-paper` (form card and table body only keep `bg-white`)                                                                   |
| `bg-gray-50`, `tone="muted"`                      | `bg-paper-2`                                                                                                                 |
| `bg-primary` section / panel                      | `bg-secondary-900` (Process, FinalCta panel, the `quote` InlineCta)                                                          |
| `bg-accent` FinalCta slab                         | the navy inset panel (§5.12)                                                                                                 |
| `text-gray-900`                                   | `text-secondary-900` (headings) or `text-ink-soft` (body)                                                                    |
| `text-gray-700`, `text-gray-800`                  | `text-ink-soft`                                                                                                              |
| `text-gray-600`, `text-gray-500`, `text-gray-400` | `text-ink-mute` (small text, captions) — placeholders `placeholder:text-ink-mute`                                            |
| headings in `text-primary` (83 uses)              | `text-secondary-900`                                                                                                         |
| `text-accent-600`, `text-accent-300`, eyebrows    | `text-primary-700` on paper; `text-accent` on navy                                                                           |
| `border-gray-100/200/300`                         | `border-hairline` (decorative); inputs `border-ink-mute`                                                                     |
| `divide-gray-100/200`                             | `divide-hairline`                                                                                                            |
| `shadow-sm/md/lg/xl`, `shadow-[…]`                | removed                                                                                                                      |
| `rounded-lg` card, `rounded-2xl` photo frame      | cards `rounded-xl` (14 px); panels, large figures, hero A `rounded-2xl` (20 px); controls `rounded-full`                     |
| `text-center` on section headings                 | start-aligned (the default direction); centred text survives only on `/תודה/`, the 404, FinalCta and the footer's legal line |
| `font-extrabold` headings                         | `type-h1` / `type-h2` / `type-h3` (§2.4)                                                                                     |

`bg-green-*`, `text-red-*`, `border-red-*` on the form's success and error states are state colours
and stay.

### 2.4 `app/globals.css` — what changes outside `@theme`

Everything below goes **after** the `@theme` block, never inside it. Keyframes, if a later phase
needs one, go at the top level after the utilities layer (none is needed today; there is no
animation near a call button or the form).

**Base layer changes**

```css
@layer base {
  /* bare `border` and `divide` become the hairline */
  *,
  ::after,
  ::before,
  ::backdrop,
  ::file-selector-button {
    border-color: var(--color-hairline, currentColor);
  }

  body {
    @apply bg-paper text-ink-soft antialiased;
    font-size: 1.0625rem;
    line-height: 1.7;
    font-family: var(--font-rubik), system-ui, Arial, sans-serif;
  }
}
```

No heading colour in the base layer: a heading on navy must say `text-white` itself, and a base rule
would turn a forgotten one navy-on-navy. Every heading carries `text-secondary-900` (or `text-white`)
in its own class list.

**Utilities** — added inside the existing `@layer utilities`, below `.ltr`. They are named without a
`text-` prefix on purpose: `tailwind-merge` (inside `cn()`) treats an unknown `text-*` as a colour and
would drop it when a real colour follows.

```css
/* Type scale (docs/design-system.md §3.1) */
.type-h1 {
  font-size: clamp(2rem, 1.3rem + 2.8vw, 3.5rem);
  line-height: 1.12;
  font-weight: 700;
  text-wrap: balance;
}
.type-h2 {
  font-size: clamp(1.5rem, 1.15rem + 1.3vw, 2.25rem);
  line-height: 1.2;
  font-weight: 600;
}
.type-h3 {
  font-size: clamp(1.125rem, 1.05rem + 0.3vw, 1.25rem);
  line-height: 1.35;
  font-weight: 600;
}
.type-body {
  font-size: 1.0625rem;
  line-height: 1.7;
}
.type-eyebrow {
  font-size: 0.8125rem;
  line-height: 1.25rem;
  font-weight: 500;
}
.type-caption {
  font-size: 0.8125rem;
  line-height: 1.55;
}

/* The 44×2 px bar under a heading. Gold on navy via the modifier. */
.rule-bar::after {
  content: "";
  display: block;
  inline-size: 2.75rem;
  block-size: 2px;
  margin-block-start: 1rem;
  background-color: var(--rule-bar-color, var(--color-primary));
}
.rule-bar-on-dark {
  --rule-bar-color: var(--color-accent);
}

/* Swipe row: phones scroll sideways with scroll-snap; from `sm` it is a plain grid the page sizes.
   Lives in `@layer components`, not `utilities`, so a page's own `sm:gap-6` beats the base `gap`. */
.snap-row {
  display: flex;
  gap: 1rem;
  margin-inline: -1rem; /* bleed to the screen edge: Container is px-4 under sm */
  padding-inline: 1rem;
  padding-block-end: 0.25rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 1rem;
  scrollbar-width: none;
  list-style: none;
}
.snap-row::-webkit-scrollbar {
  display: none;
}
.snap-row > li {
  flex: 0 0 min(72vw, 17rem);
  scroll-snap-align: start;
}
@media (min-width: 40rem) {
  .snap-row {
    display: grid;
    margin-inline: 0;
    padding-inline: 0;
    overflow: visible;
    scroll-snap-type: none;
  }
  .snap-row > li {
    flex: none;
  }
}

/* Card picture: clipped by the card's radius; the zoom is pinned to the logo corner. */
.card-img {
  overflow: hidden;
}
.card-img img {
  transition: transform 0.4s ease-out;
  /* direction-agnostic: the logo sits in the physical bottom-right of every picture, LTR or RTL */
  transform-origin: right bottom;
}
.group:hover .card-img img,
.group:focus-visible .card-img img {
  transform: scale(1.02);
}

/* FAQ plus/minus on a native <details>. Bars use logical inset; no JS. */
.faq-plus {
  position: relative;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  flex: none;
}
.faq-plus::before,
.faq-plus::after {
  content: "";
  position: absolute;
  inset-inline: 0.1875rem;
  top: 50%;
  block-size: 2px;
  margin-top: -1px;
  border-radius: 1px;
  background-color: currentColor;
  transition: transform 0.2s ease-out;
}
.faq-plus::after {
  transform: rotate(90deg);
}
details[open] > summary .faq-plus::after {
  transform: rotate(0deg);
}
```

Notes for the engineer:

- The rtl-lint scan reads `.tsx` only, so the physical `right bottom` and `top` in this stylesheet do
  not trip it; the `direction-agnostic` comment is still kept so the next reader knows it is
  deliberate.
- `prefers-reduced-motion` is already handled by the global rule in the base layer (transitions go to
  0.01 ms); the zoom then lands instantly, which is harmless.
- `.snap-row > li` uses the child combinator in CSS. That is fine: the "no `>` inside an `<img>`
  class string" rule (§4.4) concerns the gate's `IMG_RE`, which stops at the first `>` of an `<img>`
  tag — never write a Tailwind `[&>…]` or `has-[>…]` variant on an `<img>`.
- A `.snap-row` item is an `<li>` that is a **direct** child of the `<ul>` — no wrapper between them
  (the same list-semantics rule `a11y.mjs` enforces for `Process`).

---

## 3. Type, shape, spacing, rhythm

### 3.1 Type scale (Rubik only)

| Role    | Class          | Size                                        | Weight | Line height | Colour                                     |
| ------- | -------------- | ------------------------------------------- | ------ | ----------- | ------------------------------------------ |
| H1      | `type-h1`      | `clamp(2rem, 1.3rem + 2.8vw, 3.5rem)`       | 700    | 1.12        | `text-secondary-900`                       |
| H2      | `type-h2`      | `clamp(1.5rem, 1.15rem + 1.3vw, 2.25rem)`   | 600    | 1.2         | `text-secondary-900`, then `.rule-bar`     |
| H3      | `type-h3`      | `clamp(1.125rem, 1.05rem + 0.3vw, 1.25rem)` | 600    | 1.35        | `text-secondary-900`                       |
| Eyebrow | `type-eyebrow` | 0.8125 rem                                  | 500    | 1.25 rem    | `text-primary-700` (`text-accent` on navy) |
| Body    | `type-body`    | 1.0625 rem (17 px)                          | 400    | 1.7         | `text-ink-soft`                            |
| Small   | —              | `text-[0.9375rem]` / `text-sm`              | 400    | default     | `text-ink-soft`                            |
| Caption | `type-caption` | 0.8125 rem                                  | 400    | 1.55        | `text-ink-mute`                            |

Resolved H1: 32 px at 390, 49.5 px at 1024, 56 px (the clamp cap) from 1152 up. Inputs are
`text-base` (16 px) so iOS never zooms. Never `font-extrabold`; never `text-center` on a section
heading. The H2 and H1 on a page carry `rule-bar` (the bar is a pseudo-element: no extra DOM).

### 3.2 Radii, borders, shadows

| Surface                                                                                   | Radius                | Border                                                            |
| ----------------------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------- |
| Hero A, `full` and `aside` figures, panels (form card, FinalCta, sticky call card, Toc)   | `rounded-2xl` (20 px) | `border border-hairline` (figures and cards); none on navy panels |
| Cards, small tiles (hero B and C, mosaic strips, card pictures), link chips, table frames | `rounded-xl` (14 px)  | `border border-hairline`                                          |
| Buttons                                                                                   | `rounded-full`        | `outline`/`ghost`/`whatsappOutline`: 2 px                         |
| Inputs                                                                                    | `rounded-lg` (8 px)   | 1 px `border-ink-mute` (≥ 3:1, §10)                               |
| Shadows                                                                                   | **none anywhere**     | the call pill's halo is not a shadow (none)                       |

A 14 px radius leaves the logo mark whole down to a 170 px tile: the mark sits ≈ 3 % in from the
corner and the arc cuts at most ≈ 4–6 px along the diagonal (art-director measurement,
2026-12-14). Never put a picture narrower than 170 px on the page, and never use a radius above
20 px on a picture.

### 3.3 Spacing and rhythm

| Where                    | Class                                                             |
| ------------------------ | ----------------------------------------------------------------- |
| Section vertical padding | `py-16 sm:py-24` (the hero uses `py-8 sm:py-12 lg:py-14`)         |
| Container                | unchanged: `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8`        |
| Heading → content        | `mt-10` (grids), `mt-6` (prose), `mt-5` after a subtitle          |
| Card gap                 | `gap-4` phone, `gap-6` from `lg` (hero, cards, mosaic: `gap-4`)   |
| Prose column             | `max-w-3xl` (768 px); body `type-body`                            |
| Reading measure          | answer paragraphs `max-w-xl` in the hero, `max-w-prose` elsewhere |

### 3.4 Section-tone sequence

`Section` tones are `paper`, `paper-2` and `navy` (§4.2). Adjacent sections alternate; the one navy
band is Process.

| #   | Homepage section             | Ground                             |
| --- | ---------------------------- | ---------------------------------- |
| 1   | Hero                         | `paper`                            |
| 2   | Lead-form band               | `paper-2`                          |
| 3   | TrustBar, then `LiveUpdates` | `paper`, between two hairlines     |
| 4   | ServicesGrid                 | `paper`                            |
| 5   | WhyUs                        | `paper-2`                          |
| 6   | Process                      | `navy` (full-bleed)                |
| 7   | Team mosaic                  | `paper`                            |
| 8   | Diagnosis                    | `paper-2`                          |
| 9   | PricingTeaser                | `paper`                            |
| 10  | ServiceAreas                 | `paper-2`                          |
| 11  | FAQ                          | `paper`                            |
| 12  | FinalCta                     | `paper` with an inset `navy` panel |
| 13  | Footer                       | `paper-2`, 3 px red top rule       |

Inner pages: `PageHeader` band on `paper` (hairline below) → first `Section` on `paper` → bands
alternate `paper-2` / `paper` → FinalCta panel → footer. A page that has a "drivers" or "transparency"
block puts it on `paper-2`.

### 3.5 Frozen dimensions (never change a size, only colour)

| What                                                                           | Value                                                               | Why                                                                           |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Header row                                                                     | `h-16` (64 px), `sticky top-0 z-40`                                 | `scroll-mt-24`, the sticky card's `top-24` and the live-kit offset hang on it |
| `MobileCtaBar`                                                                 | 53 px: 1 px top border + `py-3.5` anchors + 24 px line; `lg:hidden` | `--live-sticky-offset: 69px` (53 + 16) and the layout spacer `h-16 lg:hidden` |
| Heading anchors                                                                | `scroll-mt-24` (96 px)                                              | clears the sticky header                                                      |
| Sticky service / guide card                                                    | `sticky top-24`                                                     | same                                                                          |
| `#lead-form`                                                                   | `scroll-mt-20` (80 px)                                              | the header (64) plus 16                                                       |
| `:root --live-*`, `lib/live/**`, `public/assets/live.js`, `live-kit.lock.json` | byte-locked                                                         | CLAUDE.md §14                                                                 |

---

## 4. Components

Conventions: every recipe is a **literal class string** — never assembled from template pieces
(Tailwind's scanner and `a11y.mjs` read literals). `cn()` merges only the variant, size and caller
`className`. Logical utilities only (`ps/pe/ms/me/start/end/text-start`); no brand hex in `.tsx`.
Focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary` on
text links; the ring recipe on buttons.

### 4.1 Button (`components/ui/Button.tsx`)

Purpose: every call, WhatsApp and form action. Pills; `md` is 44 px, `lg` 56 px.

```ts
type Variant =
  | "accent"
  | "primary"
  | "whatsapp"
  | "outline"
  | "whatsappOutline"
  | "ghost";
type Size = "md" | "lg";
// Props unchanged: variant (default "primary"), size (default "md"), className, children, href | button props.
```

The default variant becomes `primary`: a bare `<Button>` is a red pill on paper. The old default
(`accent`, gold) is wrong on every paper surface.

```ts
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-secondary disabled:opacity-60 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  accent:
    "bg-accent text-accent-foreground hover:bg-accent-500 focus-visible:ring-white focus-visible:ring-offset-secondary-900",
  primary: "bg-primary text-primary-foreground hover:bg-primary-700",
  whatsapp: "bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp-hover",
  outline: "border-2 border-primary text-primary hover:bg-primary hover:text-white",
  whatsappOutline:
    "border-2 border-whatsapp text-whatsapp hover:bg-whatsapp hover:text-whatsapp-foreground",
  ghost:
    "border-2 border-white text-white hover:bg-white hover:text-secondary-900 focus-visible:ring-white focus-visible:ring-offset-secondary-900",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-14 px-7 py-3.5 text-base",
};
```

Which variant on which surface (one call colour per surface, so the call is always the strongest
object):

| Surface                                                | Call                       | WhatsApp                                                                             | Quote / other         |
| ------------------------------------------------------ | -------------------------- | ------------------------------------------------------------------------------------ | --------------------- |
| Paper, paper-2, white card                             | `primary`                  | `whatsappOutline`                                                                    | `outline` (secondary) |
| Navy (FinalCta panel, `quote` InlineCta)               | `accent`                   | `ghost` (`whatsapp` filled in the `quote` InlineCta, where it is the primary action) | —                     |
| Sticky `MobileCtaBar` (rectangular anchors, not pills) | filled `bg-primary` (§4.9) | filled `bg-whatsapp`                                                                 | —                     |
| `LeadForm` error state                                 | `outline`                  | `whatsapp`                                                                           | —                     |

Call-site changes this implies (the engineer greps `variant=` and walks the list): Header
`header-call` and the `MobileMenu` panel button `accent → primary`; Hero `hero-call` `accent → primary`,
`hero-whatsapp` `whatsapp → whatsappOutline`; service aside `service-call` `accent → primary`,
`service-whatsapp → whatsappOutline`; guide aside `articleaside-call` / `articleaside-whatsapp` the
same; `PricingTeaser` `pricing-contact accent → primary`, `pricing-call` stays `outline`,
`pricing-whatsapp → whatsappOutline`; the `/מחירון/` answer pair the same; `/תודה/`
`thanks-call accent → primary`, `thanks-whatsapp → whatsappOutline`; `LeadForm` `form-submit`
`accent → primary` (size `lg`); FinalCta `finalcta-call primary → accent`, `finalcta-whatsapp whatsapp →
ghost`; `InlineCta` `quote` keeps `whatsapp` and `accent` on its navy panel, the plain `inline` variant
becomes `whatsappOutline` + `outline`.

States: hover per variant above (darker red `primary-700`, `accent-500`, WhatsApp hover token);
`focus-visible` ring 2 px `secondary` over a 2 px white offset on paper, **white** ring over a navy
offset on `accent` and `ghost` (the two dark-surface variants carry it in their own literal);
`disabled` 60 % opacity. No `active:` transform, no halo, no shadow.

RTL: icons sit before the label in DOM order (the icon lands at the start side); a phone number stays
a `dir="ltr"` span. A `w-full` button on phones, `sm:w-auto` from `sm`, is the caller's `className`.

**How `a11y.mjs` reads this file (do not break it):** `base` must stay a single literal on one
`const base = "…"` line (the ring colour and the offset are read from it); the `accent:` and
`whatsapp:` entries must stay `key: "literal"` (it reads `hover:bg-*` and the first `text-*` from
them). Do not name any key so that it ends in `accent` or `whatsapp` followed by a colon (the new
`whatsappOutline` is safe: the regex needs `whatsapp:` with nothing between). Extend the audit as in
§10.

### 4.2 Container, Section, SectionHeading, Reveal

**Container** — unchanged.

**Section** (`components/ui/Section.tsx`)

```ts
type Tone = "paper" | "paper-2" | "navy" | "white" | "muted" | "primary"; // the last three are aliases kept until Phase 4: white→paper, muted→paper-2, primary→navy
// Props unchanged: id, tone (default "paper"), className, containerClassName, children
```

```ts
const toneClasses: Record<Tone, string> = {
  paper: "bg-paper text-ink-soft",
  "paper-2": "bg-paper-2 text-ink-soft",
  navy: "bg-secondary-900 text-white",
  white: "bg-paper text-ink-soft",
  muted: "bg-paper-2 text-ink-soft",
  primary: "bg-secondary-900 text-white",
};
// section element:  "py-16 sm:py-24"
```

The aliases make Phase 1 a pure restyle: no page changes its `tone=` yet, so `muted` turns warm-grey and
`primary` (Process) turns navy without touching a caller. Phase 4 deletes them.

**SectionHeading** (`components/ui/SectionHeading.tsx`) — start-aligned, with the bar.

```ts
{ eyebrow?: string; title: string; subtitle?: string; tone?: "dark" | "light"; id?: string; className?: string }
```

`id` lands on the `<h2>`: the swipe row's `aria-labelledby` points at it (§4.6). Always an `<h2>`.

| Part     | Dark (on paper)                                    | Light (on navy)                                             |
| -------- | -------------------------------------------------- | ----------------------------------------------------------- |
| wrapper  | `max-w-2xl`                                        | `max-w-2xl`                                                 |
| eyebrow  | `type-eyebrow mb-3 text-primary-700`               | `type-eyebrow mb-3 text-accent`                             |
| h2       | `type-h2 rule-bar font-heading text-secondary-900` | `type-h2 rule-bar rule-bar-on-dark font-heading text-white` |
| subtitle | `mt-5 type-body text-ink-soft`                     | `mt-5 type-body text-secondary-200`                         |

No `mx-auto`, no `text-center`. A page that needs a wider heading passes `className="max-w-3xl"`.

**Reveal** — unchanged (a client component, count stays 5). Rules: only on blocks that are wholly
below the first screen and in the **vertical** flow (Process items, WhyUs rows, Diagnosis checks, the
Team mosaic); **never** inside a `.snap-row` (a card scrolled off the side never "intersects" and would
stay at opacity 0), never in the hero, the form band, an image card or around a figure.

### 4.3 Header, DesktopNav, MobileMenu

Dimensions frozen (§3.5). Colour and shadow only.

| Element                     | Recipe                                                                                                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<header>`                  | `sticky top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur`                                                                                                                                                 |
| Brand link                  | `flex min-w-0 items-center gap-2 font-heading text-xl font-bold text-secondary-900 sm:text-2xl` (the logo image is unchanged: decorative `h-10 w-10`)                                                                  |
| Header call                 | `<Button variant="primary" size="md" className="hidden sm:inline-flex">` — 44 px inside the 64 px row                                                                                                                  |
| Desktop link                | `rounded text-sm font-medium text-secondary-900 decoration-primary decoration-2 underline-offset-[10px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary`        |
| Desktop trigger             | same, `inline-flex min-h-10 items-center gap-1`; chevron `text-ink-mute`                                                                                                                                               |
| Desktop panel               | `absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-y border-hairline bg-paper` (no `shadow-lg`); hub link `inline-block py-2 font-semibold text-secondary-900 underline underline-offset-4` |
| Mobile toggle               | `inline-flex h-11 w-11 items-center justify-center rounded-lg text-secondary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary lg:hidden`                                     |
| Mobile panel                | `absolute inset-x-0 top-full max-h-[calc(100dvh-8rem)] overflow-y-auto border-y border-hairline bg-paper lg:hidden`                                                                                                    |
| Mobile row (`summary`/link) | `flex min-h-11 items-center rounded text-base font-medium text-secondary-900`; the open group indents `ps-3`; hub link `font-semibold underline`                                                                       |
| Mobile call                 | `<Button variant="primary" size="lg" className="mt-3 w-full">`, `data-cta="header-call"` unchanged                                                                                                                     |

`aria-expanded` / `aria-controls`, the Escape handler, the outside-click close and `data-live-block`
are unchanged (`a11y.mjs` reads them).

### 4.4 Figure (`components/images/Figure.tsx`)

The one way a content image renders. Server component. The `<figure id="img-…" data-image-id
data-image-status>` wrapper, the `<picture><source media={PHONE_MEDIA}>` phone copy and the draft
badge are **unchanged**; the gate (`check-images-out.mjs`) reads them.

```ts
{
  image: PlacedImage;
  variant?: "full" | "aside" | "card";   // default "full"
  priority?: boolean;                    // default false — only the page's one eager image
  caption?: boolean;                     // default true; false on hero tiles, cards, the form-band picture
  captionExtra?: ReactNode;              // the gallery's link to the page the picture illustrates
  thumbnail?: boolean;                   // use image.thumb when present; implied by variant "card"
  side?: "start" | "end";                // aside only: which side the picture takes (default "start")
  enlargeHref?: string;                  // wraps the PICTURE (never the figcaption) in <a href>: zero-JS click-to-enlarge
  className?: string;
}
```

| Variant | `<figure>` classes                                                    | `<img>` classes (literal, **no `>` anywhere**)            | Caption                                                                                   |
| ------- | --------------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `full`  | `relative`                                                            | `w-full rounded-2xl border border-hairline bg-paper-2`    | below: `mt-3 type-caption text-ink-mute max-w-prose`                                      |
| `aside` | `relative grid gap-3 sm:grid-cols-[62fr_38fr] sm:items-end sm:gap-6`  | same as `full`                                            | in the 38 % column, bottom-aligned, `type-caption text-ink-mute`; stacked below on phones |
| `card`  | `card-img relative overflow-hidden rounded-xl border border-hairline` | `w-full bg-paper-2` (the figure supplies radius and clip) | never rendered (cards carry the text in the card)                                         |

- **Aside** keeps the figure at the same DOM position as today's full-width figure (so the gallery
  line still follows `work`). Picture first, `figcaption` second in the DOM; `side="end"` swaps the
  columns with `sm:grid-cols-[38fr_62fr]`, picture `sm:col-start-2`, caption `sm:col-start-1
sm:row-start-1` — reading order is unchanged. Pages alternate: the first aside on a page is
  `side="start"`, the next `"end"`, and so on. **An aside with no caption to show** (`caption={false}`
  or `image.caption === null`) renders as `full`: a 62 % picture with an empty 38 % would read as a
  broken layout.
- **Widths:** inside the 2/3 column of a service page (712 px at 1440) the aside picture is ≈ 441 px;
  at 1024 ≈ 388 px; at 768 (single column, 720) ≈ 446 px. All use the full file (1200 px, sharp at 2×).
- **`card`** shows `image.thumb` (480 px); if an entry has none it falls back to the full file and the
  page budget (§7.6) pays for it — the placement script must not create a card row for an entry
  without a thumb.
- **`enlargeHref`:** `<a href className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">`
  around the `<picture>`/`<img>` only. The link's accessible name is the picture's existing alt — no
  new string. Used by `/גלריה/` alone (§6.13); a link may not contain the gallery's own page link, so
  the `figcaption` stays outside the `<a>`.
- **No `>` in any `<img>` class string** and no `[&>…]` / `has-[>…]` variant on an `<img>`: the gate
  matches `<img\b[^>]*>` and would cut the tag at that character, losing `width`, `height` and `alt`.
- Hover: `.card-img` only (§2.4); hero tiles that are not inside a `group` link do not zoom.

### 4.5 ImageCard (`components/images/ImageCard.tsx`, new, server)

One card for every "link to a page" list: services, guides, cities. **No image → the same component
renders a text chip**, so a page can never render an image it has no placement for.

```ts
{
  href: string;
  title: string;
  kind?: RelatedKind;        // "service" | "location" | "guide" | "post" — spreads relatedAttr(kind) on the <Link>; omit on / , /שירותים/ , /איזורי-שירות/ (their cards are not "related")
  image?: PlacedImage;       // from cardImageFor(route, href); undefined → text chip
  priority?: boolean;        // forwarded to Figure — true only for the page's eager image when a card is the first picture
  eyebrow?: string;          // the service tagline (home and hub only)
  text?: string;             // the description (home and hub only — never on a related list: content-depth sharedBlocks)
  cta?: string;              // servicesGridCopy.moreLabel (home and hub only)
  headingLevel?: 3;          // wrap the title in <h3> (home and hub keep the heading they have today)
  className?: string;
}
```

```
<Link  href  {...relatedAttr(kind)}
       className="group flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-white transition-colors hover:border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
  {image && <Figure variant="card" image={image} caption={false} priority={priority} />}
  <span className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
    {eyebrow && <span className="type-eyebrow text-primary-700">…}
    <span className="type-h3 text-secondary-900">{title}</span>        // or <h3 className="type-h3 …"> when headingLevel is 3
    {text && <span className="text-[0.9375rem] leading-[1.6] text-ink-soft">…}
    {cta && <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-secondary group-hover:gap-2">{cta}<ChevronLeft className="h-4 w-4" aria-hidden /></span>}
  </span>
</Link>
```

Text-chip fallback (no `image`): the same `<Link>` without the figure and with `min-h-11 flex-row
items-center justify-between gap-2 px-4 py-3 text-sm font-medium`, the title in `text-secondary-900`,
and a `ChevronLeft` `h-4 w-4 text-ink-mute` — this is also the single shared `linkCardClass` that
`chrome.tsx`, the service page, the location page and `FamilyLinks` duplicate today.

RTL / logo: the chevron points to the start (`ChevronLeft` in RTL). **No overlay on the picture** — the
arrow and «למידע נוסף» live in the text block below it, so nothing touches the bottom-start corner.
States: hover = border to `secondary`, picture zoom 1.02 pinned bottom-right, `gap-2` nudge on the
cta; `focus-visible` = the 2 px outline (and the same zoom). Active/pressed: none.

**`cardImageFor(route, href)`** (new, `lib/card-images.ts`, pure, no module state):

> Returns the image placed at `(route, "generated")` — through `imagesFor(route, "generated")` — whose
> own page, by `pageLinkFor(image)`, is `href`; `undefined` when there is none. `href` is normalised
> first: a missing trailing slash is added, so `/services/שערי-כנף` matches the placement route
> `/services/שערי-כנף/`. First match by placement order wins.

Because a placement row exists only where the card must show a picture, "no row → text card" is the
whole fallback logic. The `-work` vs `-detail` choice (§7.3) is made when the rows are generated, not
at render time.

### 4.6 SnapRow (`components/ui/SnapRow.tsx`, new, server)

```ts
{ labelledBy: string; children: ReactNode; className?: string }   // children are <li> — direct children of the <ul>
```

`<ul className={cn("snap-row", className)} aria-labelledby={labelledBy}>`. `labelledBy` is the `id`
of the section's existing H2 (`SectionHeading id`), so no new string is added. The page sets the
desktop grid on the same element (`sm:grid-cols-2 lg:grid-cols-12`) and each `<li>` its column span.
No script, no auto-advance, no arrows, no pagination dots. Scrollbar hidden; the next card peeks (the
card is `min(72vw, 17rem)`, so about a quarter of the next card shows at 390), which is the only
affordance, and keyboard users tab through the links (focus scrolls the card into view).

### 4.7 PageOpening (`components/ui/PageOpening.tsx`, new, server)

The first block under a header band on location pages, `/אודות/`, `/מחירון/`, `/שירותים/`,
`/איזורי-שירות/`. **Not** used on service or guide pages (they keep the 3-column grid with the sticky
call card beside the answer, §6.1).

```ts
{ answer: ReactNode; figure?: ReactNode; split?: "5-7" | "6-6"; className?: string }
```

```
<div className={cn("grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-10", className)}>
  <div className={figure ? (split === "6-6" ? "lg:col-span-6" : "lg:col-span-5") : "lg:col-span-12 max-w-3xl"}>{answer}</div>
  {figure && <div className={split === "6-6" ? "lg:col-span-6" : "lg:col-span-7"}>{figure}</div>}
</div>
```

DOM order: **answer first, figure second** (so the answer is the first block after the H1 and, with the
figure after it, the eager image is still the first content image). Widths inside the 1088 px content
box (gap 40): `5-7` → 430 px answer, 618 px figure; `6-6` → 524 px each; at 1024 (960 content) `5-7` is
377 / 543 px. Below `lg` one column: answer, then figure. The `answer` slot holds today's answer block
(`AnswerBlock` heading + paragraph); a page's `Toc` and the rest of its prose sit **below** the opening,
in the page's `max-w-3xl` column.

### 4.8 FieldStrip and TeamMosaic (`components/images/`)

**FieldStrip** keeps its job (two or three tiles of a route's `strip-*` / `pair-*` slots; renders
nothing below two) and loses `band` and the hard-coded `priority={i === 0}`.

```ts
{ route: string; variant: "duo" | "trio"; eagerId?: string; className?: string }
```

| Variant | Layout                                                                                                                     | Used on                       |
| ------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `duo`   | `grid grid-cols-2 gap-4`; the second tile `mt-6 sm:mt-10` (staggered). Tiles `Figure variant="full" caption={false}`       | `/שירותים/` (pair-1, pair-2)  |
| `trio`  | `grid grid-cols-2 gap-4`; tile 1 in a `col-span-2` wrapper, tiles 2 and 3 one column each (A over B and C, as in the hero) | `/איזורי-שירות/` (strip-1..3) |

All tiles render on every width (no `hidden sm:block`); each `<Figure priority={img.id === eagerId}>`.
The homepage no longer uses `FieldStrip`: its three strips move into the mosaic.

**TeamMosaic** (rewrite of `TeamTeaser.tsx`, server). Props:

```ts
{ team: PlacedImage | undefined; tiles: readonly (PlacedImage | undefined)[]; eyebrow: string; title: string; text: string; href: string; linkLabel: string; eagerId?: string }
```

Renders nothing without `team`. Tiles render only when at least two resolve (the strip rule). The page
passes `tiles` in the **fixed order** `[strip-2, strip-1, strip-3]` (§5.7). Layout (the plan's team
band): `<Section id="team" tone="paper">`, `grid gap-10 lg:grid-cols-12 lg:items-center`: the text block
first in the DOM (`lg:col-span-4`: eyebrow, `h2`, text, link), then the mosaic (`lg:col-span-8`): `team`
as `Figure variant="full"` **with its own caption**, then a row of tiles `grid grid-cols-2 gap-4
sm:grid-cols-3 mt-4`, each `Figure variant="card" caption={false}`; the third tile is `hidden sm:block`.

### 4.9 Layout chrome — Footer and MobileCtaBar

**Footer** — `paper-2`, ink text, the 3 px red top rule; structure, links and the images note verbatim.

| Element        | Recipe                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `<footer>`     | `border-t-[3px] border-primary bg-paper-2 text-ink-soft`                                                                                        |
| Brand line     | `font-heading text-2xl font-bold text-secondary-900`; tagline `mt-3 text-sm text-ink-mute`                                                      |
| Column heading | `font-semibold text-secondary-900`                                                                                                              |
| Icons          | `h-4 w-4 text-primary-700` (were `text-accent-400`, unreadable on paper)                                                                        |
| Links          | `text-ink-soft underline-offset-4 hover:text-secondary-900 hover:underline`; `areaLinkClass` keeps `flex min-h-11 items-center lg:min-h-0`      |
| Legal row      | `border-t border-hairline`, text `text-xs text-ink-mute` (5.41 on `paper-2`)                                                                    |
| Images note    | the `<p data-images-notice="footer">` keeps its text and the `/גלריה/` link; `text-xs text-ink-mute`, link `underline hover:text-secondary-900` |

**MobileCtaBar** — colours only; the 53 px is frozen.

```
bar:   fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-hairline bg-paper lg:hidden      (no shadow)
call:  flex items-center justify-center gap-2 bg-primary py-3.5 font-semibold text-primary-foreground   data-cta="sticky-call"
wa:    flex items-center justify-center gap-2 bg-whatsapp py-3.5 font-semibold text-whatsapp-foreground  data-cta="sticky-whatsapp"
```

The call anchor turns from gold to red so the site speaks one call colour on paper (white on
`primary` 6.94:1). Keep `py-3.5`, the 1 px border and the 24 px line: any change moves
`--live-sticky-offset`.

### 4.10 PageHeader (`components/layout/PageHeader.tsx`)

A flat paper band. **The JSON-LD script block and its `graph(...)` call are untouched** — only the
wrapper classes and the text recipe change; the single `BreadcrumbList` stays.

```
wrapper:   border-b border-hairline bg-paper
Container: py-10 sm:py-14
nav:       mb-4 text-sm text-ink-mute      (ol: flex flex-wrap items-center gap-1.5)
crumb link: inline-flex min-h-11 items-center underline-offset-4 hover:text-secondary-900 hover:underline   (separator "/" aria-hidden; the current crumb is `min-w-0 truncate`)
current:   text-secondary-900  aria-current="page"
h1:        type-h1 rule-bar font-heading text-secondary-900
subtitle:  mt-5 max-w-2xl type-body text-ink-soft
```

No picture inside it, ever: the answer must stay the first block after the H1.

### 4.11 Faq (`components/marketing/Faq.tsx`)

Native `<details name>` with the first row `open`, the `<h3>` inside the `<summary>`, the optional
`moreAt` link in the answer — all unchanged (`a11y.mjs` and the FAQPage JSON-LD depend on them).
Hairline rows, a CSS plus/minus instead of the chevron.

```
list:     mx-auto mt-10 max-w-3xl divide-y divide-hairline border-y border-hairline          (callers' className still merges: "mx-0 mt-5 max-w-none")
summary:  flex min-h-14 w-full cursor-pointer list-none items-center justify-between gap-4 py-4 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-secondary [&::-webkit-details-marker]:hidden
h3:       font-heading text-base font-medium text-secondary-900 sm:text-lg
icon:     <span className="faq-plus text-primary-700" aria-hidden />
answer:   pb-6 text-[0.9375rem] leading-[1.7] text-ink-soft       (moreAt link: min-h-11, font-semibold text-secondary underline underline-offset-4 hover:text-primary-700)
```

The `<h2>` wrapper when `heading` is passed: `type-h2 rule-bar text-secondary-900` (was `text-xl text-primary`).

### 4.12 Toc (`components/ui/Toc.tsx`)

`<nav data-toc>` + native `<details>`, collapsed — unchanged structure. `details`: `group rounded-xl
border border-hairline bg-paper-2`; `summary`: `type-h3 min-h-11 … text-secondary-900`, chevron
`text-ink-mute`; `ol`: `list-decimal ps-11 pe-5 pb-3 text-ink-soft marker:text-ink-mute`; links `inline-flex
min-h-11 items-center font-medium text-secondary underline-offset-4 hover:text-primary-700 hover:underline`.

### 4.13 Content blocks — tables, callouts, answer, link chips

| Piece (`blocks.tsx`, `ContentSections.tsx`, `chrome.tsx`)    | Recipe                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnswerBlock` (guide)                                        | h2 `type-h3 scroll-mt-24 text-secondary-900`; answer `<p>`: `mt-3 border-s-2 border-primary bg-paper-2 py-4 ps-5 pe-4 text-lg leading-[1.7] text-secondary-900`                                                                                                                                                                                                                                                                          |
| `AnswerBlock` (pages, `ContentSections`)                     | h2 `type-h3 text-secondary-900`; paragraph `mt-3 type-body text-ink-soft` — no box                                                                                                                                                                                                                                                                                                                                                       |
| Section headings in prose                                    | `mt-12 scroll-mt-24 type-h3 text-secondary-900` (H2 in the DOM, H3 size)                                                                                                                                                                                                                                                                                                                                                                 |
| `ArticleTable`                                               | frame `mt-6 overflow-x-auto rounded-xl border border-hairline bg-white` with `role="region"`, `aria-labelledby` = the caption's `useId` and `tabIndex={0}` (a sideways scroller must be keyboard-reachable); caption `px-4 py-3 text-start text-sm font-semibold text-secondary-900`; `thead` `bg-paper-2 text-ink-soft`; `tbody divide-y divide-hairline`; row header `text-secondary-900 font-medium`; cells `text-ink-soft`; no zebra |
| `Callout` `note`                                             | `mt-6 flex gap-3 rounded-xl border-s-2 border-secondary bg-paper-2 p-4 text-ink-soft`, icon `text-secondary`                                                                                                                                                                                                                                                                                                                             |
| `Callout` `warn`                                             | `mt-6 flex gap-3 rounded-xl border-s-2 border-primary bg-primary-50 p-4 text-secondary-900`, icon `text-primary-700`                                                                                                                                                                                                                                                                                                                     |
| `InlineCta` `inline`                                         | `mt-8 rounded-2xl border border-hairline bg-paper-2 p-6`; buttons `whatsappOutline` + `outline`                                                                                                                                                                                                                                                                                                                                          |
| `InlineCta` `quote`                                          | `mt-8 rounded-2xl bg-secondary-900 p-6 text-white`; buttons `whatsapp` + `accent`                                                                                                                                                                                                                                                                                                                                                        |
| `ArticleMeta`                                                | `text-sm text-ink-mute`, icons `text-ink-mute`                                                                                                                                                                                                                                                                                                                                                                                           |
| Lists in prose                                               | `ps-6 text-ink-soft marker:text-primary-700` (check-lists keep a `Check` icon `text-primary-700`)                                                                                                                                                                                                                                                                                                                                        |
| `linkCardClass` (single source: export it from `chrome.tsx`) | `flex min-h-11 items-center justify-between gap-2 rounded-xl border border-hairline bg-white px-4 py-3 text-sm font-medium text-secondary-900 transition-colors hover:border-secondary hover:text-secondary`                                                                                                                                                                                                                             |
| `LinkedText` links                                           | `font-semibold text-secondary underline underline-offset-4 hover:text-primary-700`                                                                                                                                                                                                                                                                                                                                                       |

`Callout` and `AnswerBlock` keep their ARIA (`role="note"`, heading ids). Cities and posts remain text
chips (`linkCardClass`); guides and services become `ImageCard` where a placement exists (§6).

### 4.14 LeadForm (`components/forms/LeadForm.tsx`) — classes only

All field ids, `name`s, the honeypot, `aria-invalid` / `aria-describedby`, the `placement` prop, the
events and every `data-cta` are unchanged. The form sits on a white card, so the fields use
`ink-mute` borders.

```
fieldClass base:     w-full min-h-12 rounded-lg border bg-white px-3 py-3 text-base text-secondary-900 placeholder:text-ink-mute focus:ring-2 focus:ring-offset-1 focus:outline-none
fieldClass valid:    border-ink-mute focus:border-secondary focus:ring-secondary
fieldClass invalid:  border-red-600 focus:border-red-600 focus:ring-red-600
label:               mb-1 block text-sm font-medium text-secondary-900
error text:          mt-1 text-sm font-medium text-red-700
submit:              <Button variant="primary" size="lg" className="w-full">  (data-cta="form-submit")
consent / small:     text-center text-xs text-ink-mute ; its links  font-semibold text-secondary underline
WhatsApp link:       font-semibold text-whatsapp hover:underline   (whatsapp on white 5.42:1)
error panel:         unchanged (red state colours) — its two buttons use outline + whatsapp (§4.1)
```

Inputs are 48 px tall and 16 px (no iOS zoom). The success panel keeps `bg-green-50` (a state
colour). The form-band card around it is §5.2.

### 4.15 Link chips and FamilyLinks

`FamilyLinks` lists (services, areas, guides, current page) use `linkCardClass` chips in a `flex
flex-wrap gap-2` row; the current page is `aria-current="page"` `border-secondary bg-paper-2 text-secondary-900`.
Heading: `type-h3 text-secondary-900`. The labels above each list: `type-eyebrow text-ink-mute`.

---

## 5. Homepage (`app/page.tsx`)

DOM order (and the only order): **Hero → lead-form band → TrustBar → LiveUpdates → ServicesGrid →
WhyUs → Process → TeamMosaic → Diagnosis → PricingTeaser → ServiceAreas → Reviews (renders `null`) →
FAQ section → FinalCta.** `FieldStrip band` leaves the page (its three tiles live in the mosaic).
`LiveUpdates` stays **directly after TrustBar**, in the same `max-w-6xl` container (its own
`updatesContainerClass`); the live-kit is not touched.

### 5.1 Hero (`components/marketing/Hero.tsx`)

Light, on `paper`, in the standard `Container` (1088 px of content; the earlier 460 + 716 px geometry
inside `max-w-7xl` did not fit and is dropped). Text column first in the DOM, then one photo block.

**Pictures (D5, per the art-director picks).** All three come in through `Figure`; none carries a
caption in the hero (`caption={false}`).

| Tile | Entry (plan slot)                                     | File                                                              | Loading                | Radius        |
| ---- | ----------------------------------------------------- | ----------------------------------------------------------------- | ---------------------- | ------------- |
| A    | `gallery-generated-1` (`main` 1)                      | full 1200 × 900, 97 156 B; phones get the `-w720` copy (30 064 B) | **eager** (`priority`) | `rounded-2xl` |
| B    | `gallery-generated-3` (`main` 2)                      | 480 thumb, 17 646 B                                               | lazy                   | `rounded-xl`  |
| C    | `services-swing-main` (`main` 3) — the one man, small | 480 thumb, 23 146 B                                               | lazy                   | `rounded-xl`  |

C conditions (from the art director; the engineer enforces them, `claims-verifier` signs off): DOM
order is A, B, C, so in RTL B is at the physical right of the row and **C at the physical-left end,
away from the text column**; C is never larger than B; no caption; on phones A always sits between
the points block and the B|C row, so C is never the first picture after the points. The
people-free fallback for C is `guides-parking-barrier-lead` (4:3 thumb); if it is used, WhyUs moves to
`guides-standard-900-lead` (§5.5) so no entry shows twice.

**Grid (real arithmetic inside the 1088 px content box).**

| Viewport | Content width | Layout                                                                                    | Text col | Photo block | A         | B and C each | Block height |
| -------- | ------------: | ----------------------------------------------------------------------------------------- | -------: | ----------: | --------- | ------------ | -----------: |
| 1440     |          1088 | `lg:grid-cols-[5fr_7fr] lg:gap-12` → (1088 − 48) × 5/12 and 7/12                          |   433 px |      607 px | 607 × 455 | 295 × 221    |        ≈ 692 |
| 1024     |           960 | same grid, (960 − 48) × 5/12 and 7/12                                                     |   380 px |      532 px | 532 × 399 | 258 × 194    |        ≈ 609 |
| 768      |           720 | one column: text full width, then `sm:grid-cols-[2.1fr_1fr]` photo row (A spans two rows) |      720 |         720 | 477 × 358 | 227 × 170    |        ≈ 358 |
| 390      |           358 | one column; photos `grid-cols-2`: A spans both, then B and C                              |      358 |         358 | 358 × 268 | 173 × 130    |        ≈ 428 |

The 768 ratio is solved so the heights agree: width of B = W/3 − 12.4 for a 16 px gap, giving a
2.1 : 1 column ratio and a 1–2 px residual. Estimated text-column heights at 1440 (the H1 ≈ 125 px
over 2 lines, the answer ≈ 202 px over 7 lines, call pill 56, WhatsApp 44, form link 44, three points
≈ 84) come to ≈ 700–750 px; with `items-center` they balance against the 692 px photo block. **These
text heights are estimates** (Rubik at 17 px ≈ 8.5 px per Hebrew character); `scripts/audit/shots.mjs`
measures the real one — if the text column is taller than the photo block by more than ≈ 80 px at 1024,
drop `lg:items-center` for `lg:items-start`.

```
1440 / 1024  (RTL: text on the right, photos on the left)
+--------------------------------------------------------------------------------------+
| photos, 7/12                                  | text, 5/12                           |
| +------------------ A ------------------+     | תיקון · תחזוקה · …   (eyebrow, red)   |
| |  gallery-generated-1, eager, gate only|     | H1  navy, 56 px / 49.5 px             |
| |  607 x 455 (1440)                     |     | ▬▬  red bar 44 x 2                    |
| +---------------------------------------+     | answer  homeAnswerBlock (first <p>)   |
| +------ B ------+   +------ C ------+         | [ RED call pill, 56 px ]  hero-call   |
| | gen-3 thumb   |   | swing-main    |         | [ outline WhatsApp 44 ]   hero-whatsapp|
| | 295 x 221     |   | thumb 295x221 |         | link  leadFormHeading  → #lead-form   |
| +---------------+   +---------------+         | ✓ ✓ ✓  heroCopy.points                |
+--------------------------------------------------------------------------------------+

768
text full width (eyebrow, H1, bar, answer max-w-xl, call, WhatsApp, form link, points)
+---------------------------------------+ +-----------+
| A  477 x 358                          | | B  227x170|
|                                       | +-----------+
|                                       | | C  227x170|
+---------------------------------------+ +-----------+

390  (first screen: header 64, then text; the sticky bar covers the last 53)
eyebrow · H1 (2 lines, 32 px) · answer (≈ 9 lines) · [ red call, full width, 56 ]
[ outline WhatsApp, 44 ] · form link (44) · points  — then A (720 copy) — then B | C two-up
```

**Class recipe.**

```
<section class="bg-paper">
 <Container class="grid gap-8 py-8 sm:gap-10 sm:py-12 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-12 lg:py-14">
  <div>                                                              // text column — FIRST in the DOM
    <p class="type-eyebrow text-primary-700">{heroCopy.eyebrow}</p>
    <h1 class="type-h1 rule-bar mt-3 font-heading text-secondary-900">{heroCopy.h1}</h1>
    <p class="mt-6 max-w-xl type-body text-ink-soft">{homeAnswerBlock}</p>        // the first <p> under the H1
    <div class="mt-8 flex flex-col gap-3 sm:items-start">
      <Button href={telHref} data-cta="hero-call" variant="primary" size="lg" class="w-full sm:w-auto">…{heroCopy.callLabel} <span dir="ltr">{siteConfig.phone}</span></Button>
      <Button href={whatsappHref(defaultWhatsappMessage)} data-cta="hero-whatsapp" variant="whatsappOutline" size="md" class="w-full sm:w-auto">…{heroCopy.whatsappLabel}</Button>
      <a href="#lead-form" data-cta="hero-form" class="inline-flex min-h-11 items-center gap-1 font-semibold text-secondary underline underline-offset-4 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">{leadFormHeading}<ArrowDown class="h-4 w-4" aria-hidden /></a>
    </div>
    <ul class="mt-8 space-y-2">  <li class="flex items-center gap-2 text-[0.9375rem] font-medium text-ink-soft"><Check class="h-4 w-4 text-primary-700" aria-hidden />{point}</li> …
  </div>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-[2.1fr_1fr] sm:grid-rows-2 sm:gap-4 lg:grid-cols-2 lg:grid-rows-none">   // photo block — SECOND in the DOM
    <div class="col-span-2 sm:col-span-1 sm:row-span-2 lg:col-span-2 lg:row-span-1"><Figure image={A} variant="full" priority caption={false} /></div>
    <div><Figure image={B} variant="card" caption={false} /></div>
    <div><Figure image={C} variant="card" caption={false} /></div>
  </div>
 </Container>
</section>
```

- The form link is a plain `<a href="#lead-form">` (smooth scroll is global), 44 px tall, new
  attribute value `data-cta="hero-form"` (a row in `docs/event-taxonomy.md`; an in-page anchor is not a
  counted CTA kind, so `cta-coverage.mjs` stays green).
- The hero has **no `<h2>`** (the old `leadFormHeading` H2 moves to the form band, §5.2); the page
  keeps one `<h1>` and no skipped levels.
- A, B and C are `PlacedImage`s resolved **by the page** (`imageFor("/", "main")` returns only the
  first, so the page uses `imagesFor("/", "main")` and takes orders 1, 2, 3) and passed in as props. If
  fewer than three render, the grid degrades: A alone (no photo grid for B and C); the page still has
  exactly one eager image because `eagerIdOf` is computed from what resolved (§7.4).
- **Acceptance (screenshot-provable):** at 390 × 844 the H1, the answer and the red call pill are
  fully visible above the sticky bar with no image before them; at 1440 × 900 the call pill and A are
  both inside the first 900 px; B and C are 295 × 221 and C is left of B in RTL.
- **Recorded, not a pick problem:** the watermark on A, B and C shows the logo's «24/7» line a few
  centimetres from «תיאום מועד בשעות הפעילות». ADR 0007 records it under standing decision 3; no copy,
  alt or caption says 24/7.

### 5.2 Lead-form band (new, directly under the hero)

```
<section id="lead-form" class="scroll-mt-20 bg-paper-2 py-16 sm:py-24">
 <Container class="grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12">
  <div class="lg:col-span-5 lg:row-start-1">                          // DOM 1: heading block
    <h2 class="type-h2 rule-bar font-heading text-secondary-900">{leadFormHeading}</h2>
    <p class="mt-5 type-body text-ink-soft">{heroCopy.formSubtitle}</p>
  </div>
  <div class="rounded-2xl border border-hairline bg-white p-6 sm:p-8 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">   // DOM 2: the form card
    <LeadForm placement="hero" />
  </div>
  <div class="lg:col-span-5 lg:row-start-2 lg:self-start">            // DOM 3: the picture
    <Figure image={about-work} variant="card" caption={false} />
  </div>
 </Container>
</section>
```

Phone order is heading, subtitle, **form**, picture (DOM order). From `lg` the picture drops under the
subtitle on the inline-start side and the form card takes the 7 inline-end columns. At 1440 (gap 48):
text and picture column 425 px, form card 615 px (551 px of fields); at 1024: 378 and 540 px.

- Picture: `about-work` (people-free: an open tool bag, a new photocell pair, a sliding track),
  `work` slot order 1 on `/`, the 480 thumb (30 308 B), **`caption={false}`** — its caption («לפני החלפת
  עיניות…») would suggest a replacement is the outcome of the form.
- `<LeadForm placement="hero">` stays — the events keep `placement: "hero"`; field ids, `form-submit` and
  `form-whatsapp` are unchanged. **No call line is added under the submit button.** The earlier idea of
  repeating `heroCopy.callLabel` + the phone there would be a `tel:` link needing a `formband-call`
  `data-cta` value and an event row; the hero's own `hero-call` is one scroll away and the sticky bar is
  always in reach.
- `leadFormHeading` now appears twice on `/` (the hero link and this H2): the copy-freeze allow-list
  entry the plan expects.

### 5.3 TrustBar + LiveUpdates

`TrustBar`: `border-y border-hairline bg-paper`, `Container`, `<dl className="grid grid-cols-2 gap-y-8
py-8 sm:grid-cols-4">`; each cell `flex flex-col-reverse px-2 text-start sm:border-s sm:border-hairline
sm:px-6 sm:first:border-s-0`; `dt` `mt-1 type-caption text-ink-mute`; `dd` `font-heading text-[1.75rem]
font-semibold leading-tight text-secondary-900`. The `dt`/`dd` order and the absence of an `sr-only`
duplicate are unchanged (`a11y.mjs`). `LiveUpdates` follows immediately; its colours are the live-kit's
and are not touched.

### 5.4 ServicesGrid (`components/marketing/ServicesGrid.tsx`)

Shared by `/` and `/שירותים/`: a `route` prop selects which placements `cardImageFor` reads. Seven
image cards: each service's `-work` picture (3:2, people-free, 480 thumb) on top, tagline as the
eyebrow, the name as an `<h3>`, the description, and `servicesGridCopy.moreLabel` with an arrow.

```
<Section id="services" tone="paper">
  <SectionHeading id="services-heading" eyebrow … title … subtitle … />
  <SnapRow labelledBy="services-heading" className="mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-12">
    {cards.map((card, i) => (
      <li className={i < 4 ? "lg:col-span-3" : "lg:col-span-4"}>
        <ImageCard href={`/services/${card.slug}`} title={card.name} eyebrow={card.tagline} text={card.description}
                   cta={servicesGridCopy.moreLabel} headingLevel={3} image={cardImageFor(route, href)} priority={…}/>
```

| Width    | Layout                                                                                                                                                      | Card width (picture)                          |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 390      | swipe row, `min(72vw, 17rem)` = 272 px cards, ≈ 28 % of the next one peeks                                                                                  | 272 px (thumb 480 → 1.76× at DPR 3; accepted) |
| 640–1023 | two columns; the seventh card spans both and is centred at half width (`sm:max-lg:last:col-span-2 sm:max-lg:last:w-1/2 sm:max-lg:last:justify-self-center`) | ≈ 290–350 px                                  |
| 1024     | row 1: four cards (`col-span-3`, 222 px at 960); row 2: three (`col-span-4`, 296 px)                                                                        | 222 / 296 px                                  |
| 1440     | row 1: four cards (254 px); row 2: three (347 px)                                                                                                           | 254 / 347 px                                  |

The icon tiles and `iconMap` go; `Reveal` does not wrap these cards (§4.2). The barrier card is not
in the same viewport as WhyUs' picture on any width (§5.5). On `/שירותים/` the same component reads
`route="/שירותים/"`.

### 5.5 WhyUs

`<Section id="why-us" tone="paper-2">`, `grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-12`. DOM: heading
and list first, picture second.

- Heading: `SectionHeading eyebrow="למה דן שערים חשמליים" title="שער חשמלי שעובד — בלי כאב ראש"` — **byte
  identical**, as today. No numerals (they would be new visible numbers).
- List: `divide-y divide-hairline border-y border-hairline`, six `<li className="py-5">`: `<h3 className="type-h3
text-secondary-900">{item.title}</h3>` + `<p className="mt-2 text-[0.9375rem] leading-[1.7]
text-ink-soft">{item.body}</p>`. No icon tiles; `Reveal` allowed per row.
- Picture: **`guides-parking-barrier-lead`** (`mid` slot order 1 on `/`), the full file (132 052 B; the
  thumb, 26 498 B, is the first cut, §7.6), `Figure variant="full" caption={false}` (its caption is a
  diagnosis caption). At 1440 the column is 520 px; at 1024 456 px. It replaces the plan's
  `guides-gate-types-lead`, a near-twin of hero A (same wall, bar leaf, motor and light).
- Keep it out of the same viewport as the barrier service card where the layout allows; never next to
  a price element.

### 5.6 Process (the one full-bleed navy band)

`<Section id="process" tone="navy">`; `SectionHeading tone="light"` with the existing eyebrow and title.
Five steps as a timeline with the **existing numbers** `{i + 1}`.

```
<ol class="mt-12 grid gap-y-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-8">
  <li>                                                           // <li> is a DIRECT child of <ol> — a11y.mjs fails anything between them
    <Reveal class="ps-5 border-s border-white/25 lg:border-s-0 lg:border-t lg:ps-0 lg:pt-5">
      <span class="font-heading text-4xl font-semibold text-accent">{i + 1}</span>
      <h3 class="mt-3 font-heading text-lg font-semibold text-white">{step.title}</h3>
      <p class="mt-2 text-[0.9375rem] leading-[1.7] text-secondary-200">{step.body}</p>
```

The "line" is a border on the `Reveal` inside each `<li>` (start rule on phones and tablets, top rule
from `lg`), never a `<div>` between the list and its items. No glass cards, no rings. Contrast: gold
numerals 11.37:1, `secondary-200` body 8.81:1, white title 15.94:1.

### 5.7 Team mosaic (`TeamMosaic`, §4.8)

`aboutTeaser` text first (so on phones the eyebrow «כך נראית בדיקה של שער» stands between Process and the
men), then: `home-team` large (`Figure variant="full"`, its own caption kept, full file 80 844 B) and a
row of `home-strip-2`, `home-strip-1`, `home-strip-3` — in that DOM order — as 480 thumbs
(`Figure variant="card" caption={false}`).

| Width | Mosaic column         | team      | strips                                                               |
| ----- | --------------------- | --------- | -------------------------------------------------------------------- |
| 390   | 358 px                | 358 × 239 | two across, 171 × 128 each; **the third (`home-strip-3`) is hidden** |
| 768   | 720 px                | 720 × 480 | three across, 229 × 172 each                                         |
| 1024  | 8 of 12 cols → 543 px | 543 × 362 | three across, 170 × 128 each                                         |
| 1440  | 712 px                | 712 × 475 | three across, 226 × 170 each                                         |

Conditions (art director): `home-strip-3` (the man kneeling in the boom's lane) stays tile size and is
**never** the large slot; no shared caption or heading ties the four together; the people-free
Diagnosis picture sits between the mosaic and the price block (§5.7 → §5.8); `claims-verifier` reads
the mosaic before it ships. The optional about-note under the mosaic (decision for the lead, §11) is
**not** rendered; the footer note remains the only disclosure on `/`.

### 5.8 Diagnosis

`<Section id="diagnosis" tone="paper-2">`: `SectionHeading` (eyebrow, heading, intro as subtitle), then
`grid gap-10 lg:grid-cols-12 lg:gap-x-12`:

- **Checks** (`lg:col-span-7`): `<ol className="divide-y divide-hairline border-y border-hairline">`, six
  `<li className="flex gap-4 py-5">`: the existing number `{i + 1}` as `font-heading text-2xl
font-semibold text-primary-700` (fixed width `w-8 shrink-0`), then `<h3 className="type-h3
text-secondary-900">` and the body `mt-1 text-[0.9375rem] leading-[1.7] text-ink-soft`. Two columns of
  checks are **not** used here: the picture beside them already makes the section two-column.
- **Picture** (`lg:col-span-5`, DOM after the checks): **`services-overhead-detail`** (`detail` slot
  order 1 on `/`), 3:2 full file, 36 532 B — the cheapest picture on the page, no thumb needed — a broken
  torsion spring: a fault as found, matching the «המכניקה … קפיצי האיזון» check. Its caption is
  method-only and may show. 430 px wide at 1440, 377 at 1024; on phones it follows the checks.
- **Price block** below, full width, separated by `mt-12 border-t border-hairline pt-10`: `h3
type-h3 text-secondary-900`, paragraphs `type-body text-ink-soft max-w-3xl`, the link `min-h-11 …
font-semibold text-secondary underline` with `ChevronLeft`. Never place the picture beside
  `priceHeading` or `PricingTeaser`: a broken part beside a price reads "this repair costs X".

### 5.9 PricingTeaser

`<Section id="pricing" tone="paper">`. The table becomes a flat one-row-per-service list with hairlines
(still a real `<table>` with its `sr-only` caption and `th scope="col"`): wrapper `mx-auto mt-10 max-w-2xl
overflow-hidden rounded-xl border border-hairline bg-white`; `thead` `bg-paper-2 text-sm text-ink-soft`;
`tbody` `divide-y divide-hairline text-sm`; cells `px-5 py-4`, service `font-medium text-secondary-900`,
price `text-ink-soft` with `dir="ltr"`. Note under it: `mx-auto mt-4 max-w-2xl type-caption text-ink-mute`
(was centred; keep centred only here: it sits under a centred table). Buttons per §4.1 (`pricing-contact`
`primary` lg; with `directCta`: `pricing-call` `outline`, `pricing-whatsapp` `whatsappOutline`). The
"more" link: the Diagnosis link style.

### 5.10 ServiceAreas

`<Section id="areas" tone="paper-2">`, `SectionHeading`, then `grid gap-10 lg:grid-cols-12 lg:items-center`:
the 14 city links first (`lg:col-span-7`), the picture second (`lg:col-span-5`). **No city picture on
`/`** — that would break the page budget and the doorway protection.

- Chips: `flex flex-wrap gap-2.5`, each `inline-flex min-h-11 items-center gap-1.5 rounded-full border
border-hairline bg-white px-4 text-sm font-medium text-secondary-900 transition-colors
hover:border-secondary hover:text-secondary` with the `MapPin` icon `h-3.5 w-3.5 text-primary-700`
  (44 px tall; the old chips were 36).
- Picture: **`areas-strip-1`** (`end` slot order 1 on `/`), people-free, no region cues, `caption: null`
  already; the 480 thumb (26 718 B) because the column is ≤ 480 px wide at every width — use the full tile
  (85 204 B) only if the column ever renders wider than 480 CSS px. **Never `areas-strip-2`** (a man
  beside 14 city names reads as a local crew).

### 5.11 FAQ section

`<Section id="faq" tone="paper">`: `SectionHeading` (eyebrow, title), then the `Faq` list (§4.11), all
rows as today, `open` on the first. `Reviews` still returns `null` (golden rule 1); its slot before this section is left as it is and nothing is styled.

### 5.12 FinalCta (every page)

An inset navy panel on a paper section — the same component on `/` and on inner pages, no picture.

```
<section class="bg-paper py-10 sm:py-16">
 <Container>
  <div class="rounded-2xl bg-secondary-900 px-6 py-12 text-center sm:px-12 sm:py-16">
    <h2 class="type-h2 font-heading text-white">{finalCtaCopy.title}</h2>
    <p class="mx-auto mt-4 max-w-xl text-secondary-200">{finalCtaCopy.body}</p>
    <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Button href={telHref} data-cta="finalcta-call" variant="accent" size="lg" class="w-full sm:w-auto">…
      <Button … data-cta="finalcta-whatsapp" variant="ghost" size="lg" class="w-full sm:w-auto">…
```

Centred text is kept here on purpose (a closing call to action). No image: `pricing-layers` (worn gear
beside new gear) would read as before/after next to the panel.

### 5.13 Phone first screen (390 × 844) — what must be on it

| y (px, approx.) | Element                                                                       |
| --------------: | ----------------------------------------------------------------------------- |
|          0 – 64 | Header (logo, name, menu toggle)                                              |
|        96 – 116 | Eyebrow                                                                       |
|       128 – 218 | H1 (2 lines) + the red bar                                                    |
|       242 – 502 | Answer (≈ 9 lines at 17 px)                                                   |
|       526 – 582 | Red call pill, full width — **fully above the sticky bar (it starts at 791)** |
|       594 – 638 | WhatsApp outline                                                              |
|       654 – 698 | Form link                                                                     |
|       722 – 810 | Points (the third is partly under the sticky bar)                             |
|           ≥ 842 | Hero A (the 720 px copy), then B and C                                        |

On a 360 × 640 phone the call pill may sit partly under the sticky bar; the bar is itself the call
button, so the action is always within reach. Heights are estimates; `shots.mjs` is the proof.

---

## 6. Inner templates

All inner pages: `PageHeader` (§4.10) → body → `FinalCta` (§5.12). Breakpoints below are 390 / 768 / 1024
/ 1440; `lg` is where multi-column starts. The column maths assume the 1088 px content box (gap 40
where a 3-column grid is used: 336 px per column, the 2/3 column is 712 px).

### 6.1 Service pages (7) — `app/services/[service]/page.tsx`

Keep the 3-column grid with the **sticky call card beside the answer** (the call card must not move
down). `PageOpening` is **not** used here.

| Region                               | Recipe                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Grid                                 | `grid gap-10 lg:grid-cols-3`; main column `lg:col-span-2`, aside `lg:col-span-1`                                                                                                                                                                                                                                                 |
| Answer                               | `h2 type-h3 text-secondary-900` + `p type-body text-ink-soft` — first block in the column                                                                                                                                                                                                                                        |
| `main`                               | `Figure variant="full"` under the answer, `mt-6`, **eager**; 712 px at 1440 (full file), 626 at 1024, 720 at 768, 358 at 390                                                                                                                                                                                                     |
| `Toc`                                | as today, after `main`                                                                                                                                                                                                                                                                                                           |
| `detail`                             | `Figure variant="aside" side="start"` where the full figure is today (after `upfront.cost` and `upfront.check`)                                                                                                                                                                                                                  |
| `work`                               | `Figure variant="aside" side="end"` after the prose sections; the gallery line (`galleryLookLabel`) still follows it                                                                                                                                                                                                             |
| Process list, triggers, caveats, FAQ | numbered bullets `bg-primary` → `border border-hairline bg-white text-primary-700` circles `h-7 w-7`; `text-ink-soft`; the visit-fee sentence unchanged                                                                                                                                                                          |
| Sticky card                          | `sticky top-24 rounded-2xl border border-hairline bg-paper-2 p-6`; title `type-h3 text-secondary-900`; call `Button variant="primary" size="lg"`, `service-call`; WhatsApp `whatsappOutline`, `service-whatsapp`                                                                                                                 |
| Below the grid                       | `mt-14 border-t border-hairline pt-10`; **related services** = `ImageCard kind="service"` in `grid grid-cols-2 gap-4 lg:grid-cols-4`; **cities** = text chips (3 columns); **posts** = text chips; **related guides** = `ImageCard kind="guide"` (lead thumbs) in `grid sm:grid-cols-2 lg:grid-cols-3 gap-4`; `FamilyLinks` last |

Notes: the related guides carrying a man (`guides-not-closing-lead`, `guides-noisy-gate-lead`) sit about
25 KB of HTML after the visit-fee sentence; **never move those cards next to the fee sentence**.
Related-service cards use the other services' `-work` thumbs, so none collides with the page's own
`main`/`detail`/`work`. Related-post cards stay text (a thumbnail would repeat a service picture the
page already shows). Heaviest page `/services/שער-זרוע/` ≈ 561 KB (§7.6).

Responsive: ≤ 1023 one column (main, then the sticky card is a normal block after the article, as
today); the asides stack.

### 6.2 Location pages (14) — `app/locations/[city]/page.tsx`

| Region                | Recipe                                                                                                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Opening               | `<PageOpening split="5-7" answer={<AnswerBlock …/>} figure={<Figure image={main} variant="full" priority />} />` inside a `Section tone="paper"`; the answer first in the DOM                    |
| Body                  | `mx-auto mt-12 max-w-3xl`: `Toc`, `CityGlanceBlock`, `localNotes`, `detail` as `Figure variant="aside"`, neighbourhoods, services h2 + links, FAQ, nearby cities, `RelatedGuides`, `FamilyLinks` |
| Service links         | `ImageCard kind="service"` in `grid gap-3 sm:grid-cols-2`, with **no picture** (text chips) — see below                                                                                          |
| Nearby cities, guides | text chips (`linkCardClass`)                                                                                                                                                                     |
| Pictures              | people-free; this city's own `main` and `detail` only. No city picture on another city's page; no service `main` here                                                                            |

**Why the service links are text on city pages (conflict with the plan, §11 item 1).** Image cards
would put the same 480 thumb file on all 14 city pages. `scripts/images/check-images-out.mjs` fails any
file that appears on more than one city page ("a city page carries its own scene; one file on many of
them would be a doorway signal"). The plan's wish to show `-work` thumbs on location pages is therefore
**not built**: `ImageCard` falls back to the text chip because no `generated` placement is authored on a
city route. If the owner wants those cards, the gate rule needs scoping first (a decision for the lead,
not a layout change).

Responsive: 390 stacked (answer, then `main`); 768 stacked; ≥ 1024 `5-7` (430 / 618 px at 1440).
Heaviest city page: Haifa, 333 KB (main 196 KB + detail 137 KB; the guide and nearby-city links are text).

### 6.3 Guide pages (5) — `components/article/GuideView.tsx`

Same 3-column shell as the service page (sticky card beside the body).

| Region                    | Recipe                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Meta, answer, `lead`      | `ArticleMeta`; `AnswerBlock` (guide recipe, §4.13); `lead` `Figure variant="full" priority` under the answer; then `Toc`                                                                          |
| `mid` and `figure` blocks | `Figure variant="aside"`, alternating `start` / `end` by occurrence in the body (the first is `start`)                                                                                            |
| Tables, callouts, CTAs    | §4.13                                                                                                                                                                                             |
| Sticky card               | as §6.1 with `articleaside-call` / `articleaside-whatsapp`                                                                                                                                        |
| Below                     | related **services** = `ImageCard kind="service"` (`-work` thumbs, `grid grid-cols-2 gap-4 lg:grid-cols-3`); **locations** = text chips; **more guides** = `ImageCard kind="guide"` (lead thumbs) |

**Card faces on a guide page — the collision table** (a card never shows the entry the page already
shows as `mid`; verified against `out/` on 2026-12-14):

| Guide                     | `mid` figure               | Service cards                     | Rule applied                                                                    |
| ------------------------- | -------------------------- | --------------------------------- | ------------------------------------------------------------------------------- |
| `שער-חשמלי-לא-נסגר`       | `services-sliding-detail`  | swing, sliding                    | `-work` for both                                                                |
| `שער-חשמלי-רועש`          | `services-overhead-detail` | barrier, swing, overhead, sliding | `-work` for all                                                                 |
| `מחסום-חניה-ועד-בית`      | `services-parking-detail`  | barrier, entrance, parking        | `-work`; keep the lead and the barrier card apart (both are boom-down barriers) |
| `שער-נגרר-כנף-או-קונזולי` | `services-swing-work`      | swing, parking, sliding           | swing card → `services-swing-detail`                                            |
| `תקן-900-שער-חשמלי`       | `services-sliding-work`    | all 7                             | sliding card → `services-sliding-detail`                                        |

### 6.4 Blog posts (11) — `app/blog/[slug]/page.tsx`

`article.mx-auto.max-w-3xl`. `ArticleMeta`; `main` (`Figure variant="full" priority`, `mt-6`) after the
first paragraph; `mid` (`Figure variant="aside" side="start"`) after the paragraph past the midpoint
(unchanged placement logic). Headings in the flat `<h2>` list keep `mt-8` and `type-h3`. "More
articles" = `linkCardClass` text chips in `sm:grid-cols-2`. All 11 posts have a `main`; 8 of them reuse
a service picture, which is why related-post cards on service pages stay text.

### 6.5 `/שירותים/`

`PageOpening split="6-6"`: the answer beside `FieldStrip variant="duo"` (`pair-1`, `pair-2`; first tile
eager); the prose sections as hairline rows (`ContentSections` gets `layout="rows"`: each section
`grid gap-4 border-t border-hairline py-8 lg:grid-cols-12`, the H2 in `lg:col-span-4`, paragraphs in
`lg:col-span-8` — CSS only, no copy change); then `ServicesGrid route="/שירותים/"` (§5.4), the
`FamilyLinks` block, FinalCta. Pair tiles: 254 px wide at 1440 in the `6-6` column.

### 6.6 `/איזורי-שירות/`

`PageOpening split="6-6"`: the answer beside `FieldStrip variant="trio"` (first tile eager). Then the
prose rows, then **14 city cards**:

```
<ul class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
  {locations.map(c => <li><ImageCard href={`/locations/${c.slug}`} title={areaLinkLabel(c.prefixed)} image={cardImageFor("/איזורי-שירות/", href)} headingLevel={3}/></li>)}
```

Each card is that city's own `main` (480 thumb) with the name under it; **no `kind`** (these are not
"related" links today). Card width 254 px at 1440 / 222 at 1024 / 224 at 768 / 173 at 390. Data order,
never re-sorted for the picture. `cities-netanya-main` is weak (a dim garage, a stain that reads as dirt
and a daylight band that reads as a part-open door): the Netanya card uses **`cities-netanya-detail`**
(the salt-crusted hinge, bright and crisp at 480; it is 3:2 where the others are 4:3, so that card's
picture is ≈ 21 px shorter at 254 px — accepted, never cropped). Then `FamilyLinks` (no locations
list), FinalCta.

### 6.7 `/מדריכים/` and `/blog/`

`GuideCard` and the blog card become image-top cards: `ImageCard`-like markup (picture `Figure
variant="card"` on top when a thumb exists, else the text card), pillar eyebrow `type-eyebrow
text-primary-700`, title `type-h3`, description `text-sm leading-[1.6] text-ink-soft`, cta. Grid
`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`. The first card **that shows a picture** is the eager one
(`eagerIdOf`). `/מדריכים/`: the five lead thumbs already exist (122 KB). `/blog/`: all 11 posts show a
`main` thumb (the `thumb` slot of `/blog/`; 8 new rows beside the 3 that exist; 223 KB), which is why
the index goes uniform; the date line `time` becomes `type-caption text-ink-mute`.

### 6.8 `/אודות/`

`PageOpening split="5-7"`: the answer; the figure column holds **the team figure and its mandatory
note as one unit** — `<div><Figure image={team} variant="full" priority />{note}</div>` where the note is
`<p data-images-notice="about" className="mt-4 type-caption text-ink-mute">` directly under the figure
(the gate asserts it renders only on this route and only under a figure with people). `Toc` below the
opening. Then `aboutIntro`, `story` as `Figure variant="aside" side="start"`, the `aboutSections`, the
values as a two-column check list (`Check` `text-primary-700`), `work` as `Figure variant="aside"
side="end"`, `TrustBar`, FinalCta. If `team` is held, the priority moves to `story` (computed by
`eagerIdOf`).

### 6.9 `/צור-קשר/`

`PageContentBlock` answer; then `grid gap-10 lg:grid-cols-2`: the **details column** holds `main`
(`Figure variant="full" caption={false} priority`, `mb-6`), the details list (icon squares become `h-10
w-10 rounded-xl border border-hairline bg-white text-primary-700`; the emergency line `text-primary-700`
— was `text-accent-600`), and `work` (`Figure variant="aside"`→ rendered `full` because `caption={false}`,
`mt-10`) **under the details**, not centred under both columns — a third grid child, so on a phone the order
is details, form, `work`, and from `lg` the form spans both rows (`lg:items-start`, the card is as tall as
its content); the **form column** is the flat card
(`rounded-2xl border border-hairline bg-white p-6 sm:p-8`, `LeadForm placement="contact"`). The
transparency section is `Section tone="paper-2"` with a flat white card, `complaints-*` links unchanged
(`min-h-11`).

### 6.10 `/מחירון/`

`PageOpening` with no figure (reading column, `mx-auto max-w-3xl`): the answer heading, `answer.text`,
`pricingPageCopy.subtitle` and the call / WhatsApp pair (`pricing-call` `primary`, `pricing-whatsapp`
`whatsappOutline`); `Toc` below. The drivers sit in a `paper-2` band as hairline rows (`space-y-12`
stays; headings `type-h3`); `survey` closes the **first** driver row and `layers` the **last** one,
each as `Figure variant="aside" side="end"` (`survey` is first in DOM order, so it is the eager image);
footnote `type-caption text-ink-mute`. **No picture beside a price** — Phase 4 review: the answer carries
the 150–350 ₪ sentence, so no picture sits in its row, and `layers` has the quote-tips row between it
and `PricingTeaser`. `survey` and `layers` illustrate method, not amounts.

### 6.11 `/גלריה/`

Notice paragraph (`data-images-notice="gallery"`, `type-caption text-ink-mute`, `max-w-2xl`), then the
tiles: `grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6`, each tile a `<li>` with `Figure
variant="full" thumbnail enlargeHref={full src}` and the existing caption plus the link to the page it
illustrates (`captionExtra`, `link` from `pageLinkFor`). Tile 1 is eager. The `<a>` wraps the picture
**only**. Widths: 346 px per tile at 1440, 224 at 768 (3 columns), 171 at 390 (2 columns; captions run
≈ 8 lines there — they are the gallery's own words). 14 tiles, page cap 3 MB. The click-to-enlarge
target is the full file; this only works if every tile has a thumbnail — **10 of the 14 gallery
entries have none yet** (§11 item 2).

### 6.12 Legal, `/תודה/`, 404

Restyle only; no images (they stay on the excluded list). Legal: `PageHeader` + `Section tone="paper"`
with a `max-w-3xl` prose column (`type-body text-ink-soft`, headings `type-h3 text-secondary-900`, links
`font-semibold text-secondary underline`). `/תודה/`: the centred block is kept (`max-w-2xl text-center`),
H1 `type-h1 text-secondary-900`, call `primary`, WhatsApp `whatsappOutline`, services link `outline`
`md`. 404: `<h1>` `font-heading text-5xl font-bold text-secondary-900`, text `text-ink-soft`, the button
`<Button href="/" variant="primary">`; `data-live-calm-page` markers untouched.

---

## 7. Image placement map

### 7.1 Rules

- **Existing slot ids only** (`SlotId` in `lib/images.ts`). Reuse rows are hand-added `reuse` entries in
  `content/images/plan.json` with the shape `{ route, slot, order, of, priority: false, caption }`, then
  `plan lint`, `stage --dry-run`, `stage` (ADR 0007 decision 10). `caption` is `true` only where the page
  renders the figcaption.
- `(route, slot, order)` is unique among approved entries; `stage` must keep `placements[0]` of every
  entry unchanged — `place().route` and `pageLinkFor` read it.
- A placement the page does not render fails the gate ("placed but does not render"); a render with no
  placement fails it too. Plan rows, manifest and the page code land in **one commit**.
- **Cards** use slot `generated`, orders 1..N in display order, on the route that shows them.
  `/blog/` keeps its `thumb` slot (`thumbsFor`).
- Never place a person on a city route; never a service `main` on a city route.

### 7.2 Homepage (`/`)

| Position             | Entry                                                                            | Slot : order                     | File shown            | Notes                                                                   |
| -------------------- | -------------------------------------------------------------------------------- | -------------------------------- | --------------------- | ----------------------------------------------------------------------- |
| Hero A — **eager**   | `gallery-generated-1`                                                            | `main` : 1                       | full + `-w720`        | gate only; never beside `services-sliding-detail` on `/` (before/after) |
| Hero B               | `gallery-generated-3`                                                            | `main` : 2                       | thumb                 |                                                                         |
| Hero C (D5, one man) | `services-swing-main`                                                            | `main` : 3                       | thumb                 | fallback `guides-parking-barrier-lead`; `claims-verifier` signs off     |
| Form band            | `about-work`                                                                     | `work` : 1                       | thumb                 | `caption={false}`; never beside `services-parking-detail`               |
| Service cards ×7     | `services-<sliding\|swing\|overhead\|parking\|barrier\|shutters\|entrance>-work` | `generated` : 1..7 in data order | thumb                 | people-free; reads as its type at 480 (entrance is the weakest; kept)   |
| WhyUs                | `guides-parking-barrier-lead`                                                    | `mid` : 1                        | full (thumb is cut 1) | `caption={false}`                                                       |
| Team                 | `home-team`                                                                      | `team` : 4 (exists)              | full                  | its own caption                                                         |
| Mosaic tiles         | `home-strip-2`, `home-strip-1`, `home-strip-3`                                   | `strip-2/1/3` (exist)            | thumb                 | DOM order 2, 1, 3; the third is hidden under `sm`                       |
| Diagnosis            | `services-overhead-detail`                                                       | `detail` : 1                     | full                  | 36 532 B                                                                |
| ServiceAreas         | `areas-strip-1`                                                                  | `end` : 1                        | thumb                 | never `areas-strip-2`                                                   |

That is 14 new rows on `/` (3 `main`, 1 `work`, 7 `generated`, 1 `mid`, 1 `detail`, 1 `end`).

### 7.3 Card faces, per rule

Rule: a service card shows that service's `-work`; if the page already shows `-work` as a figure, it shows
`-detail`. A guide card shows the guide's `lead`. A city card shows that city's `main` — on
`/איזורי-שירות/` only.

| Service  | Card face                | Fallback                                          | Reads at 480 px?                                         |
| -------- | ------------------------ | ------------------------------------------------- | -------------------------------------------------------- |
| sliding  | `services-sliding-work`  | `services-sliding-detail`                         | strong                                                   |
| swing    | `services-swing-work`    | `services-swing-detail`                           | moderate (low angle); detail is strong                   |
| overhead | `services-overhead-work` | `services-overhead-detail`                        | strong                                                   |
| parking  | `services-parking-work`  | `services-parking-detail`                         | moderate (a look-alike of the sliding card)              |
| barrier  | `services-barrier-work`  | a text card — **never** `services-barrier-detail` | strong; the detail is weak (rusty cabinet, odd geometry) |
| shutters | `services-shutters-work` | `services-shutters-detail`                        | strong                                                   |
| entrance | `services-entrance-work` | `services-entrance-detail`                        | weakest (dim lobby); kept as a finished state            |

City cards: `cities-<key>-main` for all 14 keys except Netanya (`cities-netanya-detail`, §6.6).
Look-alike pairs in the grid: Holon / Yavne and Ashdod / Sharon; five galvanised sliding scenes. Keep
the data order.

### 7.4 One eager image per page, computed in one place

Today each template calls `leadSlotOf(route, [...])`, and `FieldStrip` and `TeamTeaser` hard-code their
own `priority`. Replace with a single helper in `lib/images.ts`:

```ts
type Rendered = PlacedImage | readonly (PlacedImage | undefined)[] | undefined;
/** The id of the page's single eager image: the first image of `inDomOrder` that actually renders. */
export function eagerIdOf(...inDomOrder: readonly Rendered[]): string | undefined;
```

Each page resolves its images **up front** (`imageFor`, `imagesFor`, `cardImageFor`), lists them to
`eagerIdOf` **in true DOM order**, and every `Figure` / `ImageCard` is called with `priority={image.id ===
eagerId}`. The id is unambiguous because no entry shows twice on a page. Consequences: a held `main`
moves the priority to the next picture that renders, a card thumbnail may be the eager image when
nothing above it renders, and nothing depends on module state (Next builds pages in parallel — a shared
"seen" set would be unsafe). `leadSlotOf` was removed in Phase 4, when the last template moved.

| Page type               | DOM order handed to `eagerIdOf`                                                        |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `/`                     | hero A, B, C, form picture, service cards, WhyUs, team, mosaic tiles, diagnosis, areas |
| Service                 | `main`, `detail`, `work`, related-service cards, guide cards                           |
| Location                | `main`, `detail`                                                                       |
| Guide                   | `lead`, the `figure` blocks in body order, service cards, guide cards                  |
| Blog post               | `main`, `mid`                                                                          |
| `/שירותים/`             | pair tiles, service cards                                                              |
| `/איזורי-שירות/`        | strip tiles, city cards                                                                |
| `/מדריכים/`, `/blog/`   | the cards in grid order (first one that shows a picture)                               |
| `/אודות/`               | `team`, `story`, `work`                                                                |
| `/צור-קשר/`, `/מחירון/` | `main` then `work`; `survey` then `layers`                                             |
| `/גלריה/`               | tile 1                                                                                 |

### 7.5 The dedupe rule

**Never the same manifest entry twice on a page — compare entry ids, and a thumbnail counts as its
entry.** It holds by construction: the rows are generated by the rules in §7.3 from what each page
already shows, so no page needs a runtime "seen" set. Verified cases: a service page's related-post
cards would have repeated its own `work` — so related posts stay text; `/blog/` shows 11 distinct
mains; `/` uses 18 distinct entries. **The image gate does not yet check it** (it counts bytes per
`<img>`, so a duplicate would be paid for twice but not refused): add a "same entry id twice in one
page" failure to `check-images-out.mjs` (a toolkit-rendered file — a decision for the lead, §11 item 3).

### 7.6 Bytes per page type against 921 600 B (as of 2026-12-14, real thumb sizes)

Computed by a script from `content/images/manifest.json` — the gate counts the full file's bytes for a
full `<img>` and the thumb's bytes for a thumb `<img>`, once per `<img>` (the `-w720` phone copy is not
counted).

| Page type                      | Contents                                                                                                               |                            Estimated KB | Cap                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------: | ------------------- |
| `/` (picks as §7.2)            | A 95 · B 17 · C 23 · form 30 · cards 136 · WhyUs 129 · team 79 · strips 65 · diagnosis 36 · areas 26                   | **635** (692 with `areas-strip-1` full) | 900                 |
| Service, heaviest (`שער-זרוע`) | own three 435 · 3 cards 54 · 3 guide thumbs 72                                                                         |                                 **561** | 900                 |
| Service, others                | `שערים-לחניה` 507 · `שערי-כנף` 480 · `שערים-נגררים` 478 · `שערים-לדירה` 334 · `שערים-מתרוממים` 302 · `תריסי-גלילה` 284 |                                 284–507 | 900                 |
| Location (heaviest: Haifa)     | main + detail                                                                                                          |                                 **333** | 900                 |
| Guide                          | `תקן-900` 483 · `שער-נגרר-כנף` 385 · `לא-נסגר` 355 · `מחסום` 335 · `רועש` 311                                          |                                 311–483 | 900                 |
| `/איזורי-שירות/`               | strip trio 259 + 14 city thumbs 357                                                                                    |                                 **616** | 900                 |
| `/שירותים/`                    | pair 180 + 7 service thumbs 136                                                                                        |                                 **316** | 900                 |
| `/blog/`, `/מדריכים/`          | 11 thumbs 223; 5 lead thumbs 122                                                                                       |                               223 / 122 | 900                 |
| `/גלריה/`                      | 14 tiles as thumbs (all 14 exist since Phase 4); the gate reads 266 KB for the page (1 474 KB of full files before)    |                                     266 | 3 072 (page budget) |

Cut order if a real page runs over: the Diagnosis picture → the form-band picture → WhyUs to its thumb →
the FinalCta (no picture) → on `/איזורי-שירות/` the strip trio's third tile. All thumbs the placement
map needs exist (57 of 78 have one as of 2026-12-14; none of the 21 without is a hero, card, mosaic or form-band picture), the
gallery tiles included (§6.11, Phase 4). `outBytes` (the 15 MB cap, `out/` without `out/images/`) rises with every
card; measure it from Phase 2 (backlog N34 is the lever).

Placement volume as of 2026-12-14, from the lists in code: 14 rows on `/`, 7 on `/שירותים/`, 14 on
`/איזורי-שירות/`, 21 service-card rows plus 19 guide-card rows on the service pages, 19 service-card
rows plus 16 guide-card rows on the guide pages, 8 on `/blog/` = **118 rows** — fewer than the plan's
≈ 190 because location pages carry none (§6.2). The one-shot script
`scripts/redesign/card-reuse-rows.mjs` generated them (one `--scope` per phase) and is not part of any
gate; the rows now live in `content/images/plan.json`, which is the record, and the rules above were its spec.

---

## 8. Engagement devices — and what is deliberately left out

All CSS or native HTML. No new client component (count stays 5).

| Device                           | How                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| Image-led cards                  | A visitor recognises their gate type by its picture; `ImageCard` (§4.5)                |
| Swipe row for services on phones | `.snap-row` scroll-snap; the next card peeks                                           |
| Hero link to the form            | `<a href="#lead-form" data-cta="hero-form">`; smooth scroll is global; `scroll-mt-20`  |
| Sticky call card                 | on service and guide pages (`sticky top-24`)                                           |
| Hairline FAQ                     | native `<details name>`, plus/minus in CSS                                             |
| Hover / focus zoom               | 1.02 on card pictures, origin bottom-right (the logo corner); also on `:focus-visible` |
| `Reveal`                         | only below the first screen, vertical flow only (§4.2)                                 |
| Related-click tracking           | `relatedAttr(kind)` on every `ImageCard` that sits in a related list                   |
| Click-to-enlarge                 | a plain link to the full file on `/גלריה/`; no overlay                                 |

**Left out on purpose:** pop-ups; auto-sliders and carousels with arrows or dots; counters and
animated numbers; a lightbox or any `position: fixed` top layer (the sticky bar is the site's one fixed
element); parallax; a scrim or gradient over a picture; any animation near a call button or the form;
an exit-intent or scroll-depth prompt.

---

## 9. New visible strings: none

| Need                       | Reuses                                                                      |
| -------------------------- | --------------------------------------------------------------------------- |
| Hero link to the form      | `leadFormHeading` (also the H2 of the form band — the one allow-list entry) |
| Swipe row label            | `aria-labelledby` the existing `servicesGrid` H2                            |
| Card "more" label          | `servicesGridCopy.moreLabel`                                                |
| Arrows, plus/minus, bars   | CSS or `aria-hidden` icons                                                  |
| Click-to-enlarge link name | the picture's own alt (a manifest string)                                   |
| Hero / card alts           | the manifest alt, unchanged; captions only where §5–§6 say                  |

One new attribute **value**, not a string a visitor reads: `data-cta="hero-form"` — add a row to
`docs/event-taxonomy.md`. `ImageCard` takes its `title` from the data the page already renders.

---

## 10. Accessibility checklist, and what `a11y.mjs` must learn

**Checklist (every page type, at 390 and 1440):**

- [ ] One `<h1>`; no skipped heading level (`headingSkips 0`); the answer is the first block after it.
- [ ] Every interactive target ≥ 44 × 44 px (`md` button 44, `lg` 56, chips 44, footer rows 44 on phones).
- [ ] Focus is visible on every control: a 2 px `secondary` ring over a white offset on paper; a white
      ring over a navy offset on the navy surfaces; link outlines `outline-secondary`.
- [ ] Input borders are `ink-mute` (≥ 3:1); the 1.27:1 hairline never carries meaning.
- [ ] The form: every field labelled, `aria-invalid` / `aria-describedby` on error, inputs 16 px.
- [ ] `<ul class="snap-row">` has `aria-labelledby`, `<li>` are direct children, links are keyboard-reachable.
- [ ] `Process`: nothing between `<ol>` and its `<li>` (the timeline rule is a border).
- [ ] `Faq`: native `<details>`/`<summary>`; the answers stay in the DOM; the plus/minus is `aria-hidden`.
- [ ] Every content `<img>` has its manifest alt and numeric `width` / `height`; the header logo stays `alt=""`.
- [ ] A picture is never the only carrier of information; nothing overlaps the logo corner.
- [ ] `prefers-reduced-motion`: transitions collapse (global rule); no animation to begin with.
- [ ] `html lang="he" dir="rtl"`; logical utilities only; phone numbers in `dir="ltr"` spans.
- [ ] Skip link, landmarks, the `data-live-calm-page` markers on `/תודה/` and 404 untouched.

**Contrast pairs `a11y.mjs` must learn** (`contrastChecks`, added in Phase 1, each ≥ 4.5 unless marked):

| Group                              | Pair → ratio                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paper text                         | `ink-soft` on `paper` 8.72; on `paper-2` 7.99; `ink-mute` on `paper` 5.91; on `paper-2` 5.41; on white 6.27; navy on `paper` 15.03; on `paper-2` 13.77                                |
| Red on paper                       | `primary` on `paper` 6.55 / `paper-2` 6.00 (outline text); `primary-700` on `paper` 8.44 / `paper-2` 7.73 (eyebrows, icons)                                                           |
| Call pill (red)                    | white on `primary` 6.94 (rest); white on `primary-700` 8.95 (hover) — read from the `primary` variant                                                                                 |
| Navy surfaces                      | white on `secondary-900` 15.94; `accent` on `secondary-900` 11.37; `secondary-200` on `secondary-900` 8.81                                                                            |
| Call pill (gold, on navy)          | `accent-foreground` on `accent` 9.70; on `accent-500` 6.79 — the existing accent group                                                                                                |
| WhatsApp                           | `whatsapp` on `paper` 5.11, on `paper-2` 4.68, on white 5.42 (the outline variant's text); white on `whatsapp` 5.42 / hover 6.63                                                      |
| Links                              | `secondary` on `paper` 6.38 and on `paper-2` 5.85                                                                                                                                     |
| Focus indicator (≥ 3:1, SC 1.4.11) | ring `secondary` on `paper` 6.38; white offset band on `primary` (existing); **white ring on `secondary-900` 15.94** (the navy surfaces)                                              |
| Input border (≥ 3:1)               | `ink-mute` on white 6.27 and on `paper` 5.91                                                                                                                                          |
| Must NOT appear                    | `accent-600` text on `paper-2` (4.25); gold text on paper (1.32); `primary` text on navy (2.30) — a source check for `text-accent-600` and for `text-primary` inside a navy `Section` |

**Source checks to add or keep:** `Process.tsx` — no element between `<ol>` and `<li>` (keep); `TrustBar.tsx`
— no `sr-only` `<dt>` duplicate (keep); `Button.tsx` — `base` is one literal and the `ring` colour token
exists in `@theme` (keep; the reader must also accept `focus-visible:ring-white` inside a variant); a new
check that `ServicesGrid.tsx` renders `aria-labelledby` on its `SnapRow`; and — in `check-images-out.mjs`
or a new audit — no `>` inside any `<img>` class string and no entry id twice on a page.

**Existing `a11y.mjs` behaviours the build must not trip:** a `whatsapp` variant restyled as a ghost
produces "no WhatsApp colour classes read" (it is not: the filled variant stays); `themeColors()` stops
at the first `}` of `@theme`; a heading above `Process`'s `<ol>` is fine, a `<div>` inside it is not.

---

## 11. Decisions and conflicts for the lead

**Status of each item as of 2026-12-14** (the commit is the one that built it):

| #   | Status                                                                                                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Held, as specified.** City pages keep text service chips (`ImageCard` with no picture); the gate rule and ADR 0007 decision 7 are unchanged. Phase 3 `49b51f0`.                      |
| 2   | **Resolved** — the 10 gallery thumbnails were derived; 57 of 78 entries carry a thumb. Phase 4 `43d6398`.                                                                              |
| 3   | **Resolved** — site-local in `scripts/audit/images.mjs` (`repeatedImages 0`, `imgTagsWithGt 0`). Phase 2 `99ce818`.                                                                    |
| 4   | **Resolved** — `eagerIdOf` in `lib/images.ts`; `leadSlotOf` and the hard-coded `priority` are gone. Phase 2 `99ce818`, the last branches in Phase 4 `43d6398`.                         |
| 5   | **Resolved** — the sticky bar's call half is `bg-primary`. Phase 1 `50e3f2d`.                                                                                                          |
| 6   | **Resolved** — the `hero-form` row is in `docs/event-taxonomy.md`. Phase 2 `99ce818`.                                                                                                  |
| 7   | **Not built** — no images note under the homepage mosaic, as the spec said. Still the owner's option.                                                                                  |
| 8   | **Built as specified** (`services-swing-main`, `claims-verifier` signed off in Phase 2); the Phase 5 review leaves keeping it to the owner ([owner-actions.md](owner-actions.md) 6.6). |
| 9   | **Resolved** — measured in Phase 2 (`lg:items-start`).                                                                                                                                 |

1. **City pages cannot show service thumbnails.** `check-images-out.mjs` fails any file that appears on
   more than one city page, and 14 pages sharing one `-work` thumb is exactly that. The plan's "service
   links become image cards on location pages" is therefore not built (§6.2); they render as text
   chips and the plan-row generator writes none. To get them, the gate rule must be scoped to
   non-card images first (and ADR 0007 decision 7 amended). **Owner-level wording check:** D6 and the
   ADR are unchanged by this.
2. **Gallery click-to-enlarge needs thumbnails the picks did not list.** 10 of the 14 gallery tiles have
   no thumb: `gallery-generated-2, -4, -5, -6, -7` and `services-overhead-main`, `-parking-main`,
   `-barrier-main`, `-shutters-main`, `-entrance-main`. Without them the tile shows the full file and
   the enlarge link would point at the same bytes. Derive them with the Media Studio tool (480 px,
   ≈ 20–30 KB each), or accept a gallery without the enlarge link.
3. **Dedupe is not gated.** Add "same entry id twice in one page" to the images gate (or a new audit
   script) before Phase 2 — §7.5. `check-images-out.mjs` is rendered by the toolkit port, so the change
   belongs upstream. **Resolved 2026-12-14 (Phase 2):** built site-local in `scripts/audit/images.mjs`
   (`repeatedImages`, plus `imgTagsWithGt` for the `>` rule of §4.4), so the fleet-rendered gate and
   Media Studio stay untouched; `npm run audit` fails on either.
4. **`eagerIdOf` replaces `leadSlotOf` and the hard-coded `priority`** in `FieldStrip`, `TeamTeaser`,
   `GuideCard`, the blog card and `ArticleBody`. One helper, one commit, then delete the old branches.
5. **The sticky bar's call anchor turns red** (`bg-primary`, 6.94:1) so the site speaks one call colour
   on paper. A judgement call; reverting to gold (`bg-accent`) breaks nothing else.
6. **`docs/event-taxonomy.md` row** for `data-cta="hero-form"`; no GTM trigger is required (an in-page
   anchor).
7. **Optional, from the art director:** render the `notice.json` `about` text under the homepage team
   mosaic too. It needs an images-gate change (the marker is allowed on `/אודות/` only), a copy-freeze
   allow-list entry and a `claims-verifier` pass; this spec does **not** include it.
8. **Hero C.** `services-swing-main` (a man greasing a hinge, looking down) replaces the plan's
   `services-sliding-main`, which read "he checks it → it's done" beside hero A. Either way it goes to
   `claims-verifier`; the fallback is `guides-parking-barrier-lead`, and then WhyUs must switch to
   `guides-standard-900-lead`.
9. **Text-column height in the hero is estimated, not measured** (§5.1) until `shots.mjs` runs.
   **Measured 2026-12-14 (Phase 2):** at 1024 the text column ran ≈ 735 px against a ≈ 610 px photo
   block (≈ 125 px over the 80 px bound), so the hero uses `lg:items-start`.

---

## 12. Build hand-off

| Phase | Sections the engineer builds                                                   | Proved by                                                                                                                                                            | Status (as of 2026-12-14)                            |
| ----- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1     | §2 tokens and utilities; §4.1–§4.3, §4.9–§4.15; the `a11y.mjs` additions (§10) | `npm run gate`, `rtl-lint` (`bannedUtilities 0`, `hexLiterals 0`), `a11y` pairs, `copy-freeze` 0                                                                     | ✅ built, `50e3f2d`                                  |
| 2     | §4.4–§4.8, §7.4; §5 whole homepage; the home reuse rows                        | `images:check` (one eager, first in DOM), `perf.mjs` bytes, `shots.mjs` at 390 / 768 / 1024 / 1440, `visual-qa-reviewer`; `claims-verifier` on hero C and the mosaic | ✅ built, `99ce818`; the owner approved the homepage |
| 3     | §6.1, §6.2; their card rows                                                    | `images:check`, the heaviest page re-measured against 921 600 B                                                                                                      | ✅ built, `49b51f0`                                  |
| 4     | §6.3–§6.12; drop the `Section` tone aliases                                    | `links.mjs`, `images:check`, the `/אודות/` note under its figure, `/גלריה/` cap                                                                                      | ✅ built, `43d6398`                                  |

**Phase 5** (review, fixes, docs sync, deploy prep) is not a build phase: its reviewer fixes are in the working tree, uncommitted, as of 2026-12-14. **Not deployed.** The deploy waits for the owner's word, after `deploy-site.ps1 -DryRun`.

Every phase: `npm run audit:env` → `npm run gate` → `npm run images:check` → `node
scripts/audit/copy-freeze.mjs`; reviewers in parallel; no deploy without the owner's word.
