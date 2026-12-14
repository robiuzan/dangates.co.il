---
name: visual-redesign
description: The procedure for ANY visual change on dangates.co.il under the "Paper Gate" redesign (backlog N38, ADR 0007) — read docs/design-system.md and the ADR, take baseline shots and numbers, build, reuse existing placements and 480 px thumbnails through the Media Studio toolkit (plan.json reuse rows → plan lint → stage --dry-run → stage; plan rows, manifest and code in one commit), measure with the gate, images:check, copy-freeze.mjs (0 changed strings) and shots.mjs, review with visual-qa-reviewer and the five other reviewers, and never deploy; with the gotchas that break the gates (one eager image, no ">" in an img class string, literal Button classes, frozen header and bar sizes, data-cta on every call and form link). Use when restyling a component, laying out a hero or card, moving an image, or touching app/globals.css tokens. Triggers: "redesign", "restyle", "new layout", "hero", "image card", "swipe row", "design system", "paper gate", "עיצוב מחדש", "עיצוב דף הבית", "שינוי ויזואלי".
allowed-tools: Read, Grep, Glob, Bash
---

# Visual redesign — the procedure for any visual change

Backlog N38, decided by the owner on 2026-12-14 (D1–D6, quoted in ADR 0007): a light, airy,
photo-led "Paper Gate" look across the whole site, built in phases, homepage first, with **not one
word of existing copy changed** and the 78 existing images shown in more places. This skill is the
procedure; `docs/design-system.md` is the spec (tokens, type, components, breakpoints, the slot-id
map); `docs/decisions/0007-image-presentation-and-redesign.md` is the rulebook that relaxed the
image rules of ADR 0006 and decides every borderline case.

## What is built (as of 2026-12-14)

Phases 0–4 and the Phase 5 fixes are on the branch `redesign` (`git diff main...redesign`), not
deployed. The shared parts, so a change reuses them instead of inventing a sibling:

- `components/images/` — `Figure` (`variant` `full` | `aside` | `card`, `side`, `enlargeHref`),
  `ImageCard` (picture-top card, or the text card when `cardImageFor` finds no row), `FieldStrip`
  (`duo` | `trio`, `stripTiles`), `TeamMosaic` (home only).
- `components/ui/` — `PageOpening` (answer beside a figure, `5-7` | `6-6`), `SnapRow` (CSS scroll-snap
  swipe row), `HoursText` (keeps an hours range on one line, changes no character), `Toc`.
- `lib/card-images.ts` `cardImageFor(route, href)`; `lib/images.ts` `eagerIdOf(...inDomOrder)`, which
  replaced `leadSlotOf` and the hard-coded `priority` of the strip and the teaser.
- `components/marketing/` — `Hero` (three pictures), `LeadFormBand` (the form, directly under the hero,
  `placement="hero"`, the hero's `hero-form` anchor links to it), `ServicesGrid`, `WhyUs`,
  `Diagnosis`, `ServiceAreas`.

## Baseline — re-measure first

Never quote a remembered number. Measure before the first edit, so every later number is a diff:

```bash
npm run audit:env                              # step 0 — 0 failures before you start
npm run gate                                   # lint → typecheck → format:check → build → audit; read against the known baseline
node scripts/audit/shots.mjs --label before    # baseline PNGs at 390 / 768 / 1024 / 1440, outside the repo
node scripts/audit/shots.mjs --label before --lcp   # baseline lab LCP and CLS
```

Write down `outBytes`, `rscBytes`, `imagesBytes` and `clientComponents` from the gate's output. The one
known failure is the `content-depth` post floor (owner-actions 3.8); anything else red is yours to
explain before you start. `npm run audit` refuses a stale `out/` — rebuild before asserting.

## 1. Read the contract

1. `docs/design-system.md` — the recipe for the component you are touching. If it is silent, the change
   is a design decision: take it to `visual-designer`, who amends that file; never invent a token or a
   breakpoint in `.tsx`.
2. ADR 0007 — what is allowed now (hero images, cards, thumbnails, swipe rows, click-to-enlarge) and what
   is still refused (cropping the logo corner, a person on a city page, a character beside a claim).
3. `page-imagery` (what a picture may say), `hebrew-rtl` (logical utilities), `engagement-ux` (no
   pop-ups, no new client component).

## 2. Build

`rtl-frontend-engineer` builds from the spec: server components by default (the client set stays at 5,
`perf.mjs` → `clientComponents`), logical Tailwind utilities only, `@theme` tokens only (no hex in
markup), strings only from `lib/content.ts` / `content/**` / the manifest. A layout that seems to need a
new visible string is a layout to redraw — the copy is frozen.

## 3. Images — reuse, never regenerate

An extra use of an existing picture is a **placement**, not a render. Pixels, alt, caption and sha256 do
not change; only `manifest.json` placements do, and only the toolkit writes it.

1. **Thumbnails.** A card wants a 480 px thumbnail. Only the entries with a `-thumb` file have one (57 of
   the 78 as of 2026-12-14; none of the 21 without is a card face); derive the rest with Media Studio's `page-images/tools/thumb-copies.mjs` (`--dry-run` first). It reuses the
   toolkit's own thumbnail box and byte budget and keeps the logo mark.
2. **Plan rows by hand.** Add `reuse` rows to `content/images/plan.json` (never re-run the plan
   generator), using existing slot ids only, `priority: false`. Card faces come from
   `node scripts/redesign/card-reuse-rows.mjs --scope services | guides | services-index | areas-index |
blog-index [--dry-run]` (re-runnable per scope; `/מדריכים/` needs none).
3. **Lint, dry-run, stage.** From Media Studio: `node page-images/cli.mjs plan lint --site dangates`, then
   `stage --site dangates --only <ids> --dry-run` (read "placements +N"), then the same without
   `--dry-run`.
4. **One commit.** Plan rows, the manifest and the page code land together: the gate fails both
   "placed but does not render" and "renders without a placement".
5. Card images come through the one helper (`cardImageFor` in `lib/card-images.ts`) — a card with no
   placement renders in its text style, so a page can never show an image it has no placement for.

## 4. Measure

```bash
npm run audit:env                              # 0 failures
npm run gate                                   # only the known failure; clientComponents, missingDataCta, headingSkips,
                                               #   imagesUnsized, hexLiterals, bannedUtilities, fontPreloads must not move the wrong way
npm run images:check                           # every route ≥ 2 images, exactly one eager and it is first, every page under budget
node scripts/audit/copy-freeze.mjs             # 0 changed strings — the proof that no copy moved
node scripts/audit/shots.mjs --label after     # then --full and --lcp; compare with "before"
```

`copy-freeze.mjs --write-baseline` is for one case only: an **owner-approved** copy change. Never run it
to make a red run green. Page weight: every element ships twice (the HTML and the RSC payload) on 49
pages, so watch `outBytes` against `maxOutBytes` and `imagesBytes` against `gates.maxTotalBytes`, and
re-measure the heaviest page against its budget. As of 2026-12-14 `outBytes` is 14514986 of the 15000000
cap (485014 B headroom): every new wrapper `<div>` is priced there, and raising the cap or trimming the
card payload is the owner's call. The heaviest pages are `/` (635 KB), `/איזורי-שירות/` (616 KB) and
`/services/שער-זרוע/` (561 KB) of the 900 KB image cap.

## 5. Review — nobody self-reviews

| Reviewer                 | Looks at                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `ts-react-reviewer`      | RSC boundaries, strict TS, logical utilities, hex, the `KNOWN_CLIENT` ledger              |
| `visual-qa-reviewer`     | the shots: call button and H1 first, overflow, RTL, logo corners, tap targets, sticky bar |
| `perf-a11y-auditor`      | `outBytes`, LCP path, contrast on the new surfaces, focus rings, tap targets              |
| `cro-engagement-auditor` | `data-cta` coverage, a CTA within reach on every page, the form's events                  |
| `claims-verifier`        | any character or picture near copy; a decorative number is a claim                        |
| `image-qa-reviewer`      | the manifest against `public/` and `out/` after a `stage`                                 |

A stop-ship from `visual-qa-reviewer` is fixed by the writer and re-shot, not argued.

## 6. Never deploy

The redesign ships in **one** deploy for the whole site, on the owner's word, through `deploy-dangates`
(`-DryRun` first). This skill stops at a green gate and a reviewed set of screenshots. No `updated` /
`dateModified` moves: no visible copy changed.

## Checklist

- [ ] `docs/design-system.md` and ADR 0007 read; the component has a recipe
- [ ] baseline gate numbers and `before` shots taken
- [ ] no `.tsx` string typed that is not already in `lib/content.ts`, `content/**` or the manifest
- [ ] new image uses are plan rows + manifest + code in one commit; `plan lint` clean; `--dry-run` read
- [ ] `npm run audit:env` 0 · `npm run gate` known baseline only · `npm run images:check` green
- [ ] `node scripts/audit/copy-freeze.mjs` → 0 changed strings
- [ ] `after` shots at 390 / 768 / 1024 / 1440 reviewed by `visual-qa-reviewer`
- [ ] every reviewer in §5 that applies has reported; a new `data-cta` value is in `docs/event-taxonomy.md`
- [ ] nothing deployed; no `--write-baseline` without the owner's copy approval

## Gotchas

- **One eager image per page**, and it is the first content `<img>` in DOM order. `FieldStrip` and
  `TeamMosaic` take the page's `eagerId` (from `eagerIdOf`); each page decides its eager image once, from what actually
  renders, so a held image can never leave a lazy picture first.
- **Never the same manifest entry twice on a page** — a thumbnail of an image counts as the same entry
  (`scripts/audit/images.mjs` → `repeatedImages 0`).
- **`eagerIdOf` gets what actually renders, in DOM order.** A strip below two tiles is passed as
  `undefined` (`stripTiles` does it), a figure inside a conditional branch only when that branch
  renders (`/אודות/` passes `team` only when its page is written), and the `PageHeader`-less homepage
  lists hero, form band, cards, WhyUs, team, tiles, diagnosis, areas.
- **No `>` inside an `<img>` class string** (an arbitrary variant like `[&>*]:` breaks the gate's `IMG_RE`).
- **A city's picture never appears on another city's page, and no person on a city page.** City cards
  with pictures live on `/איזורי-שירות/` only; "nearby cities" on a city page stay text.
- **A character never sits beside a claim.** A man in a hero tile, a team mosaic or a diagnosis block goes
  through `claims-verifier`; a people-free tile is the fallback.
- **The logo mark** in each image's physical bottom-right corner stays whole and uncovered: no caption,
  gradient, badge or crop on that corner. Hover zoom uses `transform-origin: right bottom` with a
  `// direction-agnostic` comment. The «24/7» line on the logo is on every picture as supplied (standing
  owner decision) — it is not copy, and it is not to be cropped away.
- **`Button` class strings stay literal** — `a11y.mjs` parses them; a computed class is invisible to the
  contrast check. Pill variants and the call variant per surface are literal strings.
- **Keyframes live outside the `@theme` colour block** in `app/globals.css`.
- **A utility must be able to beat a component class.** `.snap-row` lives in `@layer components`, not
  `utilities`: unlayered or utilities-layer CSS would win over a page's `sm:gap-6`. Check the order in the
  built CSS when a utility "does nothing".
- **`aria-label` text is counted by `copy-freeze.mjs`; `aria-labelledby` is not.** Name a region by
  pointing at visible text it already contains (the `ArticleTable` scroller is `role="region"`
  `tabIndex={0}` `aria-labelledby` its caption) — a new `aria-label` string is a new visible-text unit
  and fails the freeze.
- **Tap targets, measured:** breadcrumb links, the footer call and email links and the contact page's
  call, WhatsApp and email links carry `min-h-11`, as does the link chip (`linkCardClass`).
  The long current crumb is `min-w-0 truncate` so it stays on one line.
- **Headlines break evenly:** `.type-h1` carries `text-wrap: balance`; look at a three-line H1 on a
  phone before shipping a font or size change.
- **Form fields:** the focus and invalid rings are full-opacity `ring-secondary` and `ring-red-600`
  with `ring-offset-1` (the earlier 40 %-opacity ring was too faint on white).
- **Full-page shots can lie about `Reveal`.** A blank box in a `--full` capture is usually a block that
  has not revealed yet; re-shoot the viewport (or `/שירותים/` at 768) before filing it.
- **`Process` keeps its `<li>` as direct children of the `<ol>`**; never wrap an `<li>` in `Reveal`.
- **Frozen dimensions:** header `h-16`, the 53 px `MobileCtaBar`, `top-24` anchors, the 69 px live offset
  (`--live-sticky-offset`). Colour and shadow may change; these sizes may not. Live-kit files and
  `:root --live-*` are byte-locked (CLAUDE.md §14).
- **`LiveUpdates` stays directly after `TrustBar`**, same container.
- **Every `tel:`, `wa.me/`, `mailto:` and submit — and every `<a>` to `/צור-קשר/` inside `<main>` —
  carries `data-cta` `{placement}-{action}`** (`cta-coverage.mjs`). A new value goes into
  `docs/event-taxonomy.md` in the same change. The hero form link is `hero-form`.
- **Do not break the lead form** when the hero is rebuilt: `LeadForm placement="hero"`, every field id,
  `form-submit` and `form-whatsapp` stay as they are, so the events keep working.
- **Reading `out/` is fine; editing it is denied.** A draft build (`out/.images-draft`, `out/.live-draft`)
  is never judged or deployed.
- **Static export:** no `headers()`, no middleware, no API routes, no animation library; engagement devices
  are CSS and native HTML (scroll-snap rows, `<details>`, `:hover` zoom) — no pop-ups, auto-sliders,
  counters or lightbox overlays.
