# ADR 0007 — Image presentation and the "Paper Gate" redesign

**Date:** 2026-12-14 · **Status:** **Accepted** (the owner's decisions D1–D6 in chat, 2026-12-14;
backlog N38, Sprint 11) · **built through Phase 4 on the branch `redesign`, not deployed** (as of 2026-12-14) · **Supersedes in part** [ADR 0006](0006-ai-renderings-under-one-note.md):
decision 5 (placement) and the no-crop rule · **live after the redesign's one deploy**

## Context

ADR 0006 put 78 AI renderings on the 46 content routes and fixed how they sit: a plain `<figure>` in
the text flow at full column width, the first directly after the answer block, nothing cropped, no
slider, lightbox, popup or floating thumbnails, and the hero left as text. Those rules were written
before a single image existed, to keep every picture honest and every logo corner whole. The images
are live since 2026-11-12, and the owner now finds the site generic: a flat red hero slab with a
tall form card and no picture above the fold, four near-identical icon-card grids in a row, a plain
red band at the top of every inner page, and figures that read as framed rectangles between
paragraphs.

On 2026-12-14 the owner asked, in chat, for a redesign: a more attractive homepage, above all the
hero, with images built in elegantly; the contact form out of the hero and into its own section right
beneath it; the **existing** 78 images shown on every page type in a more flattering way and in more
places; an elegant, flat, clean design that invites engagement; **not one word of existing copy
changed**; and a feel taken from canopia.co.il, dviraluminum.co.il and opal-alum.co.il.

The decisions, as given (owner, in chat, 2026-12-14):

| #   | Question                                                    | Owner's answer                                                                                                                  |
| --- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| D1  | "In a flatter way"                                          | All three: more flattering, more images per page, flat clean style                                                              |
| D2  | Scope                                                       | Whole-site look, built in phases, homepage first                                                                                |
| D3  | Image rules (reverses page-images decision 5 of 2026-11-11) | Free hand: cropping, swipe rows on phones, click-to-enlarge allowed; the logo mark stays visible                                |
| D4  | Mood                                                        | Light and airy — warm off-white page, dark text, red only as an accent; the headline beside three photos in their natural shape |
| D5  | People in the hero                                          | One man, small picture; the main hero picture shows only a gate                                                                 |
| D6  | City pictures on city cards                                 | Yes                                                                                                                             |

The plan that follows from them is the approved "Paper Gate" plan (backlog N38). This ADR records
the rules it changes and the rules it keeps, so the image doctrine in CLAUDE.md §15, the
`page-imagery` skill and `docs/page-images-policy.md` can be rewritten to match when the redesign
ships.

## Decision

1. **Hero pictures are allowed.** The homepage hero carries three pictures: one large people-free
   gate picture, one second people-free picture and, by D5, one small picture with one man. There is
   exactly one eager image per page and it is the first content image in DOM order; the text column
   (eyebrow, H1, the answer, the call button) comes first in the DOM, so on a phone nothing
   precedes the H1 and the call button. The other hero pictures are lazy and use the 480px
   thumbnails. This replaces "the hero stays text" in the `page-imagery` skill and in the
   `image-art-director` agent.
2. **Image-led cards.** Service, guide and city cards may show a picture on top, from the 480px
   thumbnail of an image that is already placed on that page. A card with no placement renders in its
   text style, so a page never renders an image it has no placement for.
3. **Aside figures.** Beside the answer or the prose, a figure may sit at about 62% of the column
   with its caption beside it (alternating sides, stacked on phones), in the same DOM position as
   today's full-width figure. Full-width figures stay for each page's `main` / `lead` picture.
   This replaces "in the text flow, full column width".
4. **Swipe rows.** A row of cards may scroll sideways on phones using CSS scroll-snap alone: no
   script, no new client component, no auto-advance. The row is labelled by an existing heading.
5. **Click-to-enlarge is a plain link** from a picture to its full file on `/גלריה/`. There is no
   overlay, no top layer and no script. The link's accessible name is the picture's existing alt.
6. **Cropping is allowed and not used by this design.** D3 gives a free hand; the design does not
   need one. Every picture shows in its natural 4:3 or 3:2 shape, so the logo mark in the physical
   bottom-right corner is always whole. **The logo corner is never covered**: no text, badge,
   gradient, arrow, caption or neighbouring element overlaps it, and a hover zoom pins its origin to
   that corner. Should a later change crop, it may not remove the corner.
7. **What stays, unchanged from ADR 0006 and CLAUDE.md §15:**
   - Illustrations, never evidence. A picture never testifies to a job, city, date, customer, price,
     warranty, rating or credential, and no text beside it says what business-facts marks 🔶.
   - One site-wide note (`content/images/notice.json`), verbatim, in its three places.
   - The characters are `tech-a` and `tech-b`: never named, never staff, never a byline, author or
     `Person` node. City pages stay people-free.
   - **No city picture on another city's page.** The image gate and the toolkit both refuse it (the
     doorway-page protection). The "nearby cities" cards on a city page therefore stay text. D6
     applies to `/איזורי-שירות/`, where each of the 14 cards shows that city's own `main`.
   - A deployed image file is never deleted.
   - No rendering in `og:image`, `twitter:image`, JSON-LD or an `ImageObject`.
   - The logo as supplied, its «24/7» line included (ADR 0006 decision 3). Three renderings will now
     be visible in the hero, each carrying that line. This is recorded here, not a new claim: the
     lexicon is unchanged, and no copy, alt, caption or note says 24/7.
   - Hebrew alt and caption are the toolkit's, from the finished pixels. A reused picture reuses its
     manifest strings; nothing is retyped.
8. **No new renders, no spend, no approval stamps.** The redesign uses only the existing 78
   approved renderings. New placements are `reuse` rows; the pixels, alt, caption and sha256 of an
   approved entry never change.
9. **A second sanctioned writer into `public/images/`.** `page-images/tools/thumb-copies.mjs` in
   Media Studio, shaped like `tools/phone-copies.mjs`, derives the 480px thumbnail of an
   already-approved full file (the toolkit's own `thumbOf()`, the same box and byte budget, the logo
   kept) and the manifest's `thumb` block. It is the second writer beside the install and the phone
   copies; it never rewrites a full file and stops if a file already exists with other bytes.
10. **Reuse placements are hand-added `plan.json` rows**, existing slot ids only, `priority: false`,
    never produced by re-running the plan generator, then `plan lint` and
    `stage --site dangates --only <ids>` (dry run first). Plan rows, manifest and the page code that
    renders them land in the same commit, because the images gate fails both a placement that does
    not render and a render with no placement.
11. **A mechanical copy freeze proves no copy changed.** `scripts/audit/copy-freeze.mjs` compares,
    per route, the visible text units of the pre-redesign build with the new one, order-insensitively
    (headings, paragraphs, list items, cells, links, buttons, labels, summaries, `<title>`, meta
    description), and checks every rendered alt and caption is a manifest string. It runs in
    `npm run gate`. An allow-list of one entry was expected: `leadFormHeading` appearing twice on `/`. As built, the
    script reads `routesChanged 0` and `wordsAdded 0` on 50 routes with the allow-list absorbing 5
    added words (as of 2026-12-14).
12. **Dates.** A change that is presentation only — no visible copy change, reused alt and caption
    being existing manifest strings — does not move a page's `updated` / `dateModified`. The owner can
    overrule this, in which case the dates move to the deploy day in the deploy commit, never
    backdated.

## Rejected

- **Red signature** (the red hero slab kept and refined, a deep red panel with a gold call pill):
  it keeps the heavy, generic feel the owner complained about, it contradicts D4 (red as an accent
  only), and its service cards would have put service `main` pictures on city pages, which the
  toolkit refuses.
- **Immersive photo** (full-bleed photographs behind the headline): it needs a crop and a text scrim
  on the photo, which covers the logo corner; it pushes the call button and the answer below an image
  on phones and carries the heaviest image load (about 894 KB of the 900 KB page cap). The judges found three
  hard-rule defects in it.
- **A lightbox overlay for click-to-enlarge:** a `position: fixed` top layer conflicts with the
  site's one-fixed-element rule (the sticky mobile call bar) and would add a client component and a
  focus trap. A plain link to the file on `/גלריה/` gives the same use with no script.
- **New renders for the hero or the cards:** the owner asked for the existing 78. Reuse costs
  nothing and needs no approval; a new render would reopen the plan, the spend cap and the board.
- **A city picture on a "nearby cities" card:** refused by the image gate and the toolkit; D6 covers
  `/איזורי-שירות/` only.

## Consequences

- ADR 0006 decision 5 and its no-crop rule no longer bind. The other seven decisions stand. The
  positions table in `docs/page-images-policy.md`, CLAUDE.md §4, §8, §13 and §15's summary, and the
  `page-imagery`, `page-images-pipeline`, `engagement-ux`, `conversion-cro` and
  `performance-web-vitals` skills are rewritten when the redesign ships (Sprint 11, Phase 5); until
  then ADR 0007 wins where they disagree.
- The per-page budget stays 900 KB (`maxPageImageBytes` 921,600) and the total 20 MB. More pictures
  per page cost bytes: the heaviest pages are re-measured before layout, and the cut order for the
  homepage is recorded in the plan (the diagnosis picture, then the form-band picture, then the
  WhyUs picture to a thumbnail).
- `outBytes` rises: every card ships in the HTML and the RSC payload. It is measured from Phase 2 on
  under the 15 MB cap; backlog N34 is the lever if it tightens.
- Phone LCP on `/` is already 3.1 s with a text LCP. Text stays first and the hero picture on a phone
  is the 720px copy; if LCP worsens, the hero picture moves below the form band on phones.
- A man appears near the headline (D5). One small frame; `claims-verifier` reads it before it ships,
  and a people-free tile of the same size is ready as the fallback.
- The «24/7» line is visible on three pictures in the hero. A confirmed answer to owner-actions 3.5
  still ends the contradiction in either direction; neither is an agent's call.
- Hover zoom is allowed (scale 1.02) with its origin on the logo corner, in a comment marked
  `direction-agnostic`.
- The engagement devices are CSS and native HTML only; the client component count stays 5. No
  pop-up, auto-slider, counter, lightbox overlay or animation near a call button or the form.

## Implementation

Backlog **N38**, **Sprint 11** in `docs/implementation-sprints.md`, on the branch `redesign`; one
deploy for the whole redesign, on the owner's word, after a passing dry run. Commits, all
2026-12-14:

| Phase | Commit    | What                                                                                                                                                      |
| ----- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | `980fef4` | this ADR, the records, `docs/design-system.md`, `copy-freeze.mjs`, `shots.mjs`, the two agents and the skill, `thumb-copies.mjs` and the first thumbnails |
| 1     | `50e3f2d` | the foundation: tokens, chrome and flat components, no layout or copy change                                                                              |
| 2     | `99ce818` | the image-led homepage and the shared image components; approved by the owner on 2026-12-14                                                               |
| 3     | `49b51f0` | service and location pages; the header on one line at 1024; `HoursText`                                                                                   |
| 4     | `43d6398` | guides, blog, hubs and static pages; the gallery thumbnails                                                                                               |
| 5     | —         | review, docs sync and deploy prep, in progress 2026-12-14; the reviewer fixes are in the working tree, uncommitted; the dry run has not been run          |

Decisions taken after acceptance (owner, in chat, 2026-12-14): the homepage is approved; the grey
"busy corner" scrim behind the logo on 8 renderings is **left as it is for now**
([owner-actions.md](../owner-actions.md) 6.5 holds the optional fix); no copy changes anywhere.
