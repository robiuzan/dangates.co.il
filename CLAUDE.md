# CLAUDE.md — דן שערים חשמליים (dangates.co.il) project rulebook

> The operating manual for any AI agent (and human) working in this repo. Project rules here
> **override** global defaults. When this file and the code disagree, fix the code. When this file and
> `Israeli services sites/roster/sites/dangates.json` disagree about a business fact, **the roster wins**.

> **Redesign status (2026-12-14): built on branch `redesign`, NOT live.** The "Paper Gate" redesign
> (backlog N38, Sprint 11, [ADR 0007](docs/decisions/0007-image-presentation-and-redesign.md), spec
> [docs/design-system.md](docs/design-system.md)) is built through Phase 4 (`980fef4` `50e3f2d`
> `99ce818` `49b51f0` `43d6398`) with the Phase 5 review fixes and this docs sync after it.
> Production still serves the pre-redesign site. It ships as **one** deploy, on the owner's word and
> after a passing `-DryRun` (§10) — nothing here is deployed, and no `updated` / `dateModified` moved
> (no visible word changed, `copy-freeze.mjs` proves it). This file describes the branch; where it
> says "live since", that is the older state of `main`.

---

## 1. Business context

- **Business:** דן שערים חשמליים (Dan Electric Gates) — repair, service and installation of electric
  gates, plus electric rolling shutters. **No street address** — the manifest carries none, and
  manifest `schema.areaServed` reads `מרכז הארץ והאזורים שמופיעים באתר` since the roster sync
  `8e8843d` (2026-11-09, Track B B5); it said "ופריסה ארצית" until then, which shipped in the client
  JS because `site.config.json` is bundled whole — `out/_next/static/` now carries 0 occurrences.
  The roster `shortPitch` stopped carrying speed, "אחריות מלאה", 24/7 and "פריסה ארצית" in
  `ad2f1ab` (2026-11-09). Do not invent an address.
- **Phone (click-to-call):** `072-2587772` · WhatsApp `+972556601006` (the owner's own — 072-2587772
  is not on WhatsApp, §14) · `info@dangates.co.il`.
  This site sets `contact.phoneOverride: true` — it is the **one** fleet site that does not use the
  shared `055-6601006` lead number. Never "correct" it to the shared one.
- **Hours:** ראשון–חמישי 08:00–18:00, שישי 08:00–15:00 — the manifest `schema.openingHours`, which
  `siteConfig.hours` is built from (`hoursLine()`). Whether a 24/7 emergency line exists is 🔶
  (owner-actions 3.5); since Sprint 4 (`1796ee7`) the site promises urgent-fault handling only
  within these hours.
- **Service area:** the copy says `serviceAreaLine` ("מרכז הארץ והאזורים שמופיעים באתר") and names
  the published areas — 14 location pages (13 cities and אזור השרון), 7 service pages, 5 guides
  (4 since Sprint 7, the fifth in `c457c31`; as of 2026-11-10), 11 blog posts. **National coverage is ❌:** the owner answered owner-actions 3.6
  on 2026-11-09 — קריות, צפון, דרום and באר שבע are not served (their four pages were retired in
  `7ed1acd` with 301s to `/איזורי-שירות/`); חיפה, אשקלון and שרון are, and ירושלים too (owner-actions 3.11,
  answered in chat 2026-11-11). Never write "פריסה ארצית".
- **Audience:** private homeowners, ועדי בתים (building committees), property managers, businesses
  with vehicle gates.
- **Core promise:** reliable diagnosis before repair, and a warranty on the work — write **אחריות על העבודה**, never "אחריות מלאה": the term, scope and
  exclusions are unconfirmed and not coming. Same-day and emergency availability are 🔶 and the copy
  promises neither. The 13 "אחריות מלאה" source hits were softened in `1796ee7` (backlog §7.2 ✅):
  `claims-grep.mjs` → `warranty-full` 0, every claim 0 live, as of 2026-11-09.
- **Conversion goals, in order:** (1) phone call, (2) WhatsApp, (3) lead form. Every page keeps a
  call/WhatsApp action within reach; the mobile CTA bar is sticky.

> ⚠️ **Not substantiated:** years in business (`foundedYear: null`), the warranty term, licences,
> insurance, 24/7 availability, response times, and every price (national coverage is not merely
> unsubstantiated but refuted — owner-actions 3.6, 2026-11-09) — the one number
> the site shows is the 150–350 ₪ technician-visit band (`priceRows` → `visitFeeRange`), itself 🔶
> as to whether it is current. `/מחירון/` explains what determines the price instead of listing
> authored ranges since `af8ba4c` (N14 — until then 8 of its 9 prices were authored estimates).
> See [docs/business-facts.md](docs/business-facts.md); **never present an unconfirmed value as
> fact.** The phrases those claims hide behind are the **claim lexicon**
> (`scripts/audit/claims.json`) — `node scripts/audit/claims-grep.mjs` and the PostToolUse hook fail
> on any of them. Ten fabricated review texts under ten real names shipped as `Review` +
> `AggregateRating` — removed from the repo and gated on 2026-08-17, off the live domain only with
> the 2026-09-06 deploy — golden rule 1.

---

## 2. Golden rules

1. **Never fabricate a business fact.** Years in business, prices, warranty terms, licences,
   insurance, ratings, reviews, certifications, customer names. If it is not in the roster manifest,
   `lib/site-config.ts`, or `lib/content.ts`, mark it `// 🔶 confirm` and add a row to
   [docs/business-facts.md](docs/business-facts.md). Fabricated reviews or ratings are a Google policy
   violation, not merely a style problem. **This site shipped exactly that until 2026-08-17 in the
   repo, and until the 2026-09-06 deploy on the live domain** — ten invented review texts under ten
   real reviewer names, wired into structured data. It is fixed in the code and live since 2026-09-06:
   `lib/content.ts` exports `reviews = []` plus `REVIEW_SOURCE_URL = null`, and
   `components/marketing/Reviews.tsx` returns `null` unless both are populated; `schema.mjs` fails if
   either type reappears. **That guard is the rule made mechanical — do not remove or work around it.**
2. **Never edit `site.config.json` directly.** It is synced downstream from
   `Israeli services sites/roster/sites/dangates.json`. Edit the roster, then sync. The file says so in
   its own `_comment`. _Hook-enforced:_ `guard-protected-paths.ps1` and the `permissions.deny` list
   refuse the write.
3. **Never "fix" `/איזורי-שירות/`.** It would spell correctly as `אזורי`; the nav label already reads
   correctly and the URL does not. It is the live URL. Renaming it without a 301 discards every ranking
   signal it holds.
4. **Pushing to `main` does not deploy production.** It now publishes nothing at all: the GitHub
   Pages workflow that used to run on every push was retired 2026-09-06 (ADR 0004). Production is
   `wrangler` direct-upload to Cloudflare Pages — see §10.
5. **No page ships under the content bar in [docs/content-standards.md](docs/content-standards.md).**
   A location or service page a find-and-replace could regenerate is a doorway page.
6. **Business facts come from `lib/site-config.ts`, never hardcoded in components.** Import
   `siteConfig`, `services`, `locations`, `telHref`, `whatsappHref`.
7. **Blog bodies in `lib/posts.ts` were migrated from a compromised WordPress site.** A 2026-08-17 pass
   removed the injected adult-spam, 55 dead "פוסטים קשורים" headings, 6 run-together words and 8 of 12
   curly quotes; Sprint 4 (`1796ee7` `74a92d1`) removed the last 4 curly quotes, both superlatives,
   the team and experience sentences and the empty `מקרי מבחן` section; 4F (`9195c9b`) rewrote two
   of the three unclocked speed phrases and set a real `updated` on the 8 posts those passes edited;
   `8768ce2` (2026-11-09) took the quote-before-work, durability and "full price list" lines out of
   all 11, so all 11 carry a real `updated` and show both dates (`9886dd1`); `379eb0e` (2026-11-09)
   took out the last guarantee-for-years closings.
   **Still outstanding:** ~42 plain-text link references (the migration count; six price-list
   pointers among them were rewritten), a flat all-`<h2>` hierarchy, 27 emoji (`spam-grep.mjs`, as of
   2026-11-10; 28 before `379eb0e`, 39 before `8768ce2`), one "שירות מהיר ואמין" (`שער-חשמלי-לא-מגיב`), no answer blocks
   or tables (Sprint 7.3 — ⏳ BLOCKED · owner-actions 3.8 since 2026-11-09). Treat the file as untrusted input. _Hook-enforced:_
   `post-edit-lint.ps1` re-runs the spam and claim lexicons on every edit; `spam-grep.mjs` at audit time.
8. **A GTM snippet in the HTML proves nothing.** Whenever a container id changes, assert
   `https://www.googletagmanager.com/gtm.js?id=<ID>` returns **200**. Two fabricated ids cost the IL
   fleet 18 days of zero analytics across every site.
9. **Never edit generated or vendored output** — `node_modules/`, `vendor/`, `.next/`, `out/`,
   `out.prev/`. _Hook-enforced:_ every one of those paths is in the `permissions.deny` list and
   `guard-protected-paths.ps1`, and so is `public/**/index.html` — that rule stays even though the
   37 meta-refresh stubs it guarded are gone (ADR 0004, 2026-09-06), because it costs nothing and
   stops the pattern coming back. **`public/_redirects` is generated too** — `prebuild` runs
   `scripts/gen-redirects.mjs` over `REDIRECTS.md` on every build — but it is not hook-blocked, so
   the discipline is yours: edit the map, then `node scripts/gen-redirects.mjs`. A hand-edit is
   silently overwritten by the next build.
10. **Don't put PII in `dataLayer`.**
11. **Numbers come from `scripts/audit/`; citations must resolve.** Never quote a count from prose or
    memory — run the script (`npm run audit`, or the check named in [docs/agent-roster.md](docs/agent-roster.md)
    §4) and say "as of <date>". Every `file:line` must point at what it names — `npm run audit:env`
    fails on a dead one; cite a function or identifier where a line number would go stale.

---

## 3. Stack

Next.js **14.2** App Router · React **18** · TypeScript strict (**`noUncheckedIndexedAccess` is on**) ·
Tailwind **v4** (CSS-first `@theme` in `app/globals.css` — there is no `tailwind.config.ts`) ·
`lucide-react` · `clsx` + `tailwind-merge` via `cn()` · `@ishub/site-kit` (vendored
tarball). Flat layout (no `src/`), path alias `@/* -> ./*`. Brand font **Rubik** for both body and
headings, loaded via `next/font`.

**`next.config.mjs` — the constraints that shape everything:**

```js
output: "export",          // static HTML into out/
trailingSlash: true,       // every URL ends in /
images: { unoptimized: true },
transpilePackages: ["@ishub/site-kit"],
```

**Static export forbids** `headers()`, `redirects()`, `rewrites()`, middleware, API routes, and ISR.

> `next.config.mjs` names the real deploy target since 2026-09-06 (N7): Cloudflare Pages via a
> `wrangler` upload of `out/`. It claimed a cPanel/Apache docroot until then — see §10.

---

## 4. Layout

```
app/
  layout.tsx              # metadata, Rubik, GTM, <html lang="he" dir="rtl">
  page.tsx                # homepage — LocalBusiness + FAQPage JSON-LD
  sitemap.ts robots.ts    # /sitemap.xml (48 URLs as of 2026-12-14, with /גלריה/; 46 from 7ed1acd), /robots.txt —
                          #   per-bot Allow + RSC_PAYLOAD_DISALLOW (the index.txt payloads, §1.3, 2b0d802)
  llms.txt/route.ts       # /llms.txt — generated from lib/llms.ts, never hand-written (Sprint 7)
  not-found.tsx           # 404
  services/[service]/     # 7 pages — Service + FAQPage JSON-LD, rendered from serviceDepth
  locations/[city]/       # 14 pages (18 until 7ed1acd retired four, owner-actions 3.6)
  blog/ blog/[slug]/      # index + 11 posts
  מדריכים/ מדריכים/[slug]/  # the guides hub (ADR 0002) — index + 5 guides, rendered from lib/guides.ts
  שירותים/ איזורי-שירות/ מחירון/ אודות/ צור-קשר/
  מדיניות-פרטיות/ הצהרת-נגישות/
  תודה/                   # thank-you page after a confirmed lead — noindex, outside the sitemap
  גלריה/                  # the renderings gallery (§15, N37 — kit commit ff065e4, 14 tiles since the
                          #   install, 2026-11-12): in the header before «מחירון»; 48 sitemap URLs
                          #   and 50 built pages with it (as of 2026-12-14). On the redesign branch each
                          #   tile is the 480px thumbnail linking to the full file (click-to-enlarge, N38)
components/
  ui/          Button Container Section SectionHeading Reveal Toc (build-time TOC, server, Sprint 8)
               PageOpening (the answer beside a figure, answer first in the DOM) · SnapRow (a CSS
               scroll-snap row, no script) · HoursText (keeps an hours range on one line, no word
               changes) — N38; LinkedText
  layout/      Header (server shell) DesktopNav + MobileMenu (the two client nav leaves — every
               service and location in one hop, Sprint 6.5; nav-context.ts hands them the menus
               once, 9886dd1) Footer PageHeader MobileCtaBar
  marketing/   Hero TrustBar ServicesGrid WhyUs Process PricingTeaser
               ServiceAreas Reviews Faq FinalCta Diagnosis FamilyLinks
               LeadFormBand (the lead form in its own band directly under the hero, N38)
               ContentSections (AnswerBlock · BulletedBlock — the depth-module renderers, Sprint 6)
  article/     ArticleBody GuideView blocks chrome — the guide block renderer, TOC and CTAs (Sprint 7)
  forms/       LeadForm
  engagement/  EngagementEvents — the one client leaf behind the six engagement events (Sprint 8.1)
  live/        Live.tsx — the fleet live-kit surfaces, server components only (§14)
  images/      Figure (the one way a content image renders — full · aside · card variants, an optional
               click-to-enlarge link) · ImageCard (the one card for a link to a page: picture on top, or
               a text chip when none is placed) · FieldStrip (variants duo and trio) · TeamMosaic (the
               team frame plus three tiles; it replaced TeamTeaser, now gone) — server only (§15, N37
               kit commit ff065e4; the card, aside, strip and mosaic forms are N38, ADR 0007, hand-edited
               after the kit commit — the Media Studio port must absorb them before it renders this
               folder again)
lib/
  site-config.ts   # ⭐ NAP, services[7], locations[14] (kind · prefixed · updated), telHref, whatsappHref
  content.ts       # ⭐ all Hebrew marketing copy; reviews = [] (gated)
  posts.ts         # ⭐ 11 migrated blog posts (untrusted — see golden rule 7)
  service-depth.ts # ServiceDepth type + serviceDepth record + module-load checks (Sprint 5)
  city-content.ts  # CityContent type + cityContent record + module-load checks (Sprint 6)
  nearby.ts        # nearbyPairs — one list of unordered location pairs, read both ways (Sprint 6);
                   #   a far pair gets a nearbyHeading on both sides (9886dd1)
  related-posts.ts # relatedPosts(): a post's related list by shared rare stems, every post reached (9886dd1)
  page-content.ts  # the copy model for /שירותים/, /איזורי-שירות/, /אודות/ (Sprint 6), /blog/, /צור-קשר/, /מדריכים/ (Sprint 7)
  guide-types.ts   # the typed block model (ADR 0003): Guide, Block, Family, Pillar, the per-family consts
  guides.ts        # ⭐ the guides registry, relatedGuides, the reverse index + module-load throws (Sprint 7)
  llms.ts          # buildLlmsTxt() — /llms.txt from siteConfig, staticPages, services, locations, guides
  nav.ts           # the header nav: headerMenus (every service / location, from the data) + headerLinks
  toc.ts           # buildToc(): a page's own H2s → TOC items, only past 900 words and 4+ headings
  engagement.ts    # relatedAttr() — the data-related contract the engagement leaf reads
  hooks/           # useEngagementEvents.ts — the six events of docs/event-taxonomy.md, no PII
  jsonld.ts        # site-local JSON-LD builders — one @graph per page (§8)
  manifest.ts      # parseManifest(): narrows site.config.json at the boundary, throws on a bad key
  authors.ts       # empty Author registry — no person is coming; a Person author is forbidden while empty
  phone.ts         # the Israeli phone pattern the lead form validates with (mobiles, 07X, landlines)
  seo.ts           # routeUrl() + ogBase — canonical and og:url from one place
  utils.ts         # cn()
  images.ts        # the images manifest read at module load — placements, slots, the one priority image per
                   #   page (eagerIdOf: the first image of those the page hands it in DOM order that
                   #   renders — N38) — throws on an entry that breaks manifest-rules (§15, N37 kit commit ff065e4)
  card-images.ts   # cardImageFor(route, href): the `generated` placement a link card shows, or none → a text chip (N38)
  live/            # fleet live-kit copies — byte-locked, never edit (§14)
scripts/gen-redirects.mjs   # emits public/_redirects (80 real 301 rules) from REDIRECTS.md; runs on prebuild
scripts/audit/     # ⭐ the measurements (14 checks in run-all.mjs as of 2026-12-14 + thresholds.json + claims.json)
                   #   — roster §4. copy-freeze.mjs (N38) proves no visible word moved against
                   #   fixtures/copy-freeze-baseline.json; shots.mjs (outside run-all) takes the 390 / 768 / 1024 /
                   #   1440 screenshots and the lab LCP for visual-qa-reviewer
scripts/redesign/  # card-reuse-rows.mjs — the one-shot generator of the `generated` card rows in plan.json
                   #   (N38, design-system §7.3); already run, kept as the record of the card-face rules
scripts/live/      # fleet live-kit gates (prebuild / postbuild) and the weekly reminder — locked (§14)
scripts/images/    # the page-images kit: check-images-out.mjs (the postbuild gate, last) + its lib/ — rendered
                   #   by the Media Studio toolkit's port, re-rendered never hand-edited (§15, N37 kit commit ff065e4)
content/images/    # ⭐ plan.json (the slot plan) · manifest.json (toolkit-written) · notice.json (the site note) (§15);
                   #   the redesign added `reuse` rows (232 placements on 78 entries as of 2026-12-14, 117 of
                   #   them `generated` card rows) — hand-added per ADR 0007 decision 10, owner decision pending (see docs/page-images-policy.md)
public/images/     # the approved renderings (full, -thumb, -w720) — only the toolkit's install writes here (§15);
                   #   78 approved, 78 phone copies and 57 derived thumbnails (213 files) as of 2026-12-14 —
                   #   8 thumbnails at the install, 2026-11-12; the rest by Media Studio `thumb-copies` (ADR 0007 decision 9)
content/services/  # ⭐ one depth module per service (<slug>.ts → ServiceDepth): answer, sections, FAQs, links
content/locations/ # ⭐ one module per location (<slug>.ts → CityContent): answer, local notes, FAQs, services
content/pages/     # ⭐ services-index · areas-index · about · blog-index · contact · guides-index — each page's own copy
content/guides/    # ⭐ one module per guide (<slug>.ts → Guide, as const satisfies) — 5 as of 2026-11-10 (4 since Sprint 7)
content/live/      # ⭐ _campaigns.mjs + _updates.mjs (the live registers) + the synced calendar (§14)
live.config.mjs    # ⭐ calm / no-card pages, this site's ⛔ claim stems, pageOfSource (§14)
live-kit.lock.json # the kit commit and the sha256 of every locked copy (§14)
site.config.json   # SiteManifest — SYNCED FROM THE ROSTER, do not edit here
public/_redirects  # GENERATED — 80 Cloudflare Pages 301 rules; edit REDIRECTS.md, not this
public/_headers    # the repo's own security headers + the report-only CSP (ADR 0004)
public/assets/live.js  # fleet live-kit browser behaviour (the switch, the card, the strip) — locked (§14)
.github/workflows/remind.yml  # the live-kit's weekly reminder — the repo's only workflow (§14)
REDIRECTS.md       # the old→new URL map the redirect generator implements
docs/              # README (the layer map — start there) · implementation-sprints (the sequenced plan)
                   # backlog · content-standards · schema-graph · keyword-map · business-facts
                   # agent-roster (routing) · owner-actions · audits/ · decisions/ (ADRs 0001–0007)
                   # event-taxonomy · design-system (the Paper Gate spec) · rank-tracking · content-calendar · competitors
                   # live-surfaces · page-images-policy (§14 and §15 in full, moved out of this file)
                   # cloudflare-runbook · gbp-runbook · growth-roadmap
                   # standards: seo-geo-aeo-strategy · eeat-and-trust · ux-cro-security
                   #   performance-guidelines · accessibility-and-i18n
                   #   mobile-ux-and-personalization · data-tracking-infrastructure
.claude/           # agents/ skills/ hooks/ rules/ workflows/ — see §13
```

**Built in Sprint 7** (commit `89439b7`, 2026-11-09; not live until the next deploy): the guides hub —
`lib/guide-types.ts`, `lib/guides.ts`, `content/guides/*.ts`, `app/מדריכים/`
([ADR 0002](docs/decisions/0002-guides-hub-route.md), [ADR 0003](docs/decisions/0003-block-content-model.md))
— and `/llms.txt` (§6.5), which is the generated route `app/llms.txt/route.ts`, not a `public/` file.
**Built in Sprint 10** (backlog N37, [ADR 0006](docs/decisions/0006-ai-renderings-under-one-note.md),
§15; live since the 2026-11-12 deploy): the images layer — `app/גלריה/`, `components/images/`,
`lib/images.ts`, `scripts/images/` and `content/images/` in the kit commit `ff065e4` (2026-11-11,
empty manifest), the slot plan in `08e4820`, and the 78 approved renderings under `public/images/`
in the install commit (2026-11-12).
**Built in Sprint 11** (backlog N38, [ADR 0007](docs/decisions/0007-image-presentation-and-redesign.md),
[docs/design-system.md](docs/design-system.md); on branch `redesign`, **not live** — deploy waits on the
owner's word): the "Paper Gate" look (light, flat, no shadows; `paper` tokens in `app/globals.css`), the
image-led homepage and cards, the `components/images/` and `components/ui/` additions above,
`lib/card-images.ts`, `scripts/audit/copy-freeze.mjs` and `scripts/redesign/`. No new client
component (still 5) and no copy change. Everything else on this layout is built; `env-doctor.mjs`
still tracks a few old planned names for the docs that mention them. (`lib/jsonld.ts` and
`lib/authors.ts` were built in Sprint 2, 2026-11-08.)

Place by responsibility: reusable presentation primitive → `ui/`; page section → `marketing/`;
structural chrome → `layout/`.

---

## 5. Data flow & source of truth

```
Israeli services sites/roster/sites/dangates.json   ← EDIT HERE for NAP/brand/schema/analytics
        │  (ops sync)
        ▼
site.config.json  (SiteManifest)                    ← never edit directly
        │
        ▼
lib/site-config.ts   manifest · siteConfig · services · locations · telHref · whatsappHref
        │
        ├── lib/content.ts   serviceCards · serviceMeta · differentiators · processSteps
        │                    trustStats · priceRows · faqs · reviews · aboutValues · navItems
        ├── lib/posts.ts     posts[11]
        ├── lib/service-depth.ts  serviceDepth  ← content/services/<slug>.ts (one per service)
        ├── lib/city-content.ts   cityContent   ← content/locations/<slug>.ts (one per location)
        ├── lib/nearby.ts         nearbyPairs · nearby()
        ├── lib/page-content.ts   ← content/pages/*.ts (the indexes, /אודות/, /blog/, /צור-קשר/, the hub)
        ├── lib/guides.ts         guides · relatedGuides · guidesForService/Location  ← content/guides/<slug>.ts
        ├── lib/llms.ts           buildLlmsTxt()  → app/llms.txt/route.ts
        ├── lib/images.ts         placements · slots · the note  ← content/images/{plan,manifest,notice}.json (§15, N37)
        ▼
app/**/page.tsx  →  components/**
```

Rule of thumb: **identity and NAP go up the chain to the roster; wording goes in `lib/content.ts`;
article bodies go in `lib/posts.ts`; each service page's depth prose goes in its own
`content/services/<slug>.ts`, each location page's in `content/locations/<slug>.ts`, each guide's in
`content/guides/<slug>.ts`, and the indexes', `/אודות/`'s, `/blog/`'s, `/צור-קשר/`'s and the hub's in
`content/pages/` (UI labels around them stay in `lib/content.ts`); layout goes in
components.** Copy never gets typed directly
into JSX. The one exception beside the live registers (§14): a figure's alt and caption live in
`content/images/manifest.json`, written by the Media Studio toolkit's `alt` step and never typed by
hand except the two text fields of a `candidate` entry, and the site-wide images note lives in
`content/images/notice.json`, mirrored in `Media Studio/sites/dangates/site.json`
`disclosure.texts` (§15).

---

## 6. RTL & localization — NON-NEGOTIABLE

- `<html lang="he" dir="rtl">` is set in `app/layout.tsx`. Do not remove it.
- Israeli formats: phone `0XX-XXX-XXXX`, currency `₪`, dates `dd/mm/yyyy`.
- **Logical Tailwind utilities ONLY** for horizontal spacing/positioning: `ps-*`/`pe-*`, `ms-*`/`me-*`,
  `start-*`/`end-*`, `text-start`/`text-end`, `space-x-reverse`.
  **BANNED:** `pl-* pr-* ml-* mr-* left-* right-* text-left text-right`. The only exception is a
  genuinely direction-agnostic case, which must carry an explanatory comment.
- Let `dir="rtl"` mirror flex/grid — don't force `flex-row-reverse` except to wrap an LTR island.
- Latin/LTR snippets inside Hebrew (phone, email, URL, price) get `dir="ltr"` and the `.ltr` helper
  from `app/globals.css` (`direction: ltr; unicode-bidi: isolate`).
- Hebrew punctuation: use גרש `׳` and גרשיים `״`, not straight quotes, in Hebrew abbreviations.
- Keep user-facing strings Hebrew. Don't mix languages mid-sentence — and note that the migrated blog
  currently breaks this rule (golden rule 7).

See the `hebrew-rtl` skill for the full rule set.

---

## 7. Code style

- **TypeScript strict.** No `any` (use `unknown` + narrowing). No non-null `!` to silence the
  compiler — handle the null case. `noUncheckedIndexedAccess` means indexed reads are
  `T | undefined`; narrow them.
- **RSC by default.** Add `"use client"` only for state, effects, or browser APIs. Keep client
  components small and leaf-level. Currently client (5, `perf.mjs` → `clientComponents`, as of
  2026-11-09): `LeadForm`, `MobileMenu`, `Reveal`, `DesktopNav` (`fd72698`, the header
  disclosures) and `EngagementEvents` (`98e38f0`, renders nothing) — each on the `KNOWN_CLIENT`
  ledger in `scripts/audit/rtl-lint.mjs`, added in the same change. It was 3 from Sprint 3, when
  `Faq` became native `<details>` and `Header` a server shell. A new client file joins that ledger
  in the change that adds it; the TOC is server-rendered and adds none. (The
  live surfaces add none: `components/live/Live.tsx` is server-only and their browser behaviour is
  the static `public/assets/live.js` — §14.)
- Imports use the `@/*` alias. No `../../..` chains.
- Compose conditional classes with `cn()` from `@/lib/utils`.
- Tailwind utilities only, **mobile-first**. Use the `@theme` tokens (`primary` `#B6070C`,
  `secondary` `#3D55AD`, `accent` gold, `font-heading`, `font-sans`) — **never hardcode brand hex in
  components**. The Paper Gate redesign (branch `redesign`, docs/design-system.md §2) adds `paper`,
  `paper-2`, `hairline`, `ink-soft` and `ink-mute` and is flat — no `shadow-*`. On gold surfaces use
  `accent-foreground` (dark text); `accent-600+` are retired as text on paper (use `primary-700`;
  `a11y.mjs` → `accent600Text 0`).
- Components PascalCase; hooks `useXxx.ts`; utilities camelCase.

---

## 8. SEO, schema, images

- **One `<h1>` per page**, matched to search intent. Everything else `<h2>`/`<h3>`, no skipped levels.
- **Titles:** the root `template` in `app/layout.tsx` already appends `| דן שערים חשמליים`. A page's
  own `title` must therefore **never append the brand again** (the doubled suffix that shipped on 25
  pages was fixed 2026-08-17; `titles.mjs` fails on a recurrence). See the `seo-metadata` skill.
- **Canonicals:** self-referencing, trailing slash, percent-escaped so they are byte-identical to the
  `sitemap.xml` `<loc>`.
- **JSON-LD** is built with `@ishub/site-kit/seo` (`localBusinessJsonLd`, `serviceJsonLd`,
  `faqJsonLd`, `breadcrumbJsonLd`, `jsonLdScript`) wrapped by the site-local builders in
  `lib/jsonld.ts` — `businessNode`, `websiteJsonLd`, `serviceNode`, `locationServiceJsonLd`,
  `articleJsonLd`, `itemListJsonLd`, `pageNode`, `breadcrumbNode`, `graph`; target graph
  [docs/schema-graph.md](docs/schema-graph.md). Since Sprint 2 (2026-11-08, `02a3144` `d8edb28`) every
  content page emits **one** script holding **one** `@graph`: pages hand `PageHeader` their `nodes`
  and it appends the one `BreadcrumbList` (47 nested routes as of 2026-12-14, `links.mjs` →
  `breadcrumbPages`; 45 from `7ed1acd` — never add a second). The business node
  ships on every page that references `#business`, with `logo`, `image`, `areaServed` as the 14
  published locations (`City` ×13 + `AdministrativeArea` ×1, named «אזור השרון» since `9886dd1`) and `hasOfferCatalog` naming the
  7 services (no `Offer`, no price); `WebSite`
  is on `/` only; `FAQPage` is on `/`, the 7 service pages, the 14 location pages and the 5 guides
  (`faqPages 27` as of 2026-11-10 — 109 questions, each marked up on one page only; 26 and 103 from
  `7ed1acd`, 30 and 115 after Sprint 7; a guide that repeats a question throws at module load); the
  14 locations emit a `Service` with `areaServed` typed from `kind`,
  the indexes `CollectionPage` + `ItemList`,
  `/אודות/` an `AboutPage` with `knowsAbout` (naming ת״י 900 חלק 21.03 as a subject since the safety
  guide shipped — never a compliance claim), `/צור-קשר/` a `ContactPage`. Blog posts emit
  `BlogPosting` with an `Organization` author, `dateModified` from `updated ?? date` (shown on the
  page beside the publish date through `ArticleMeta` since `9886dd1`) and `isPartOf` the `Blog`; the guides emit `TechArticle` (safety, component) or `Article` with the business as
  author and `citation` from their `sources`, and the hub a `CollectionPage` + `ItemList`; every
  schema URL is percent-encoded. `node scripts/audit/schema.mjs` → 0 failures, 0 warnings,
  `danglingIds 0`, `rawHebrewUrls 0` as of 2026-11-09. `Review`/`AggregateRating`,
  `Offer` and a `Person` author ship **only** when sourced, which today they are not.
- **Images:** content images are AI renderings under one site-wide note, and they render **only**
  through `components/images/Figure.tsx` (§15; backlog N37 — the kit came in the kit commit
  `ff065e4`, the 78 renderings in the install commit `490c1c5` of 2026-11-12, live since that day's deploy).
  The header logo (`public/dangates-logo.png`, `6407f83`, through the kit's `SiteImage`) is the
  only `<img>` that is not an `/images/` path — one decorative mark per page, `alt=""` — and
  `perf.mjs` → `images` and `a11y.mjs` → `imgCount` count both it and the renderings (`286` as of
  2026-12-14 on the redesign branch, where cards, asides and the homepage show each rendering in
  more places; `168` at the install, 2026-11-12; 49 at the kit commit with `/גלריה/`). The OG
  card comes from the `imgquarry.com` media host in the manifest; a rendering is never `og:image`,
  never an `image` in JSON-LD and never an `ImageObject`. Every content image carries a Hebrew
  `alt` written by the toolkit from the finished pixels (40–160 characters, describing only what is
  visible — no job, city, date, customer, count or brand) plus `width` and `height`. There is **no
  `assets/` directory and no `image:optimize` script** on this site: `sharp` and the toolkit live in
  Media Studio, never here.
  **Under the redesign (ADR 0007, branch `redesign`, not live)** `Figure` has three shapes, and a
  picture is still placed by the manifest's `(route, slot)` rows, never by page code: `full` (a
  page's `main` or `lead`), `aside` (about 62 % of the column with its caption beside it,
  alternating sides, stacked on phones; with no caption to show it renders `full`) and `card` (the
  480px thumbnail inside an `ImageCard`, caption not shown). A card shows a picture only when the
  route has a `generated` placement for the page it links to (`cardImageFor`); otherwise it is a
  text chip, so a page never renders an image it has no placement for. Cards may sit in a CSS
  scroll-snap row on phones (`SnapRow`). **Click-to-enlarge is a plain link** from a tile to its full
  file, on `/גלריה/` only — no overlay, no lightbox, no script. Cropping is allowed (D3) and not used:
  every picture keeps its 4:3 or 3:2 shape, so **the logo's bottom-right corner is never covered**
  by text, a badge or a neighbour. Each page hands `eagerIdOf` its pictures in true DOM order and
  the first one that renders is the one eager image. The homepage hero carries three pictures
  (a gate, a second gate, one small picture with one man — D5); **no city picture on another city's
  page** (the gate refuses a file on two city pages), so related-service cards on a city page stay
  text and D6's city pictures live on `/איזורי-שירות/` only. Never the same manifest entry twice on
  a page (`scripts/audit/images.mjs` fails it). The rules in full: `docs/page-images-policy.md` and ADR 0007.

---

## 9. Build gate

```
npm run audit:env   # step 0 — the environment's own self-test (citations, frontmatter, hooks, deny set)
npm run gate        # lint → typecheck → format:check → build → npm run audit
```

`npm run audit` refuses a stale `out/` — **rebuild before asserting** (backlog N12) — and exits with
the failure count. **Known-baseline rule:** the bar is not "zero failures" but "no failure absent from the
known-baseline table in `qa-build-gate` (or the latest `docs/audits/` report)" — 1 as of 2026-12-14
(`npm run gate` exits 1 on the redesign branch), the `content-depth` post floor, which waits on the post rewrite (owner-actions 3.8). A change that
adds one, or moves a number the wrong way, does not ship. The `qa-build-gate` skill adds the auditor sweep and the stop-ship list.

Since 2026-10-12 `npm run build` also runs the fleet live-kit's gates (§14) through npm's `prebuild`
(after `gen-redirects`) and `postbuild`. They fail on unapproved live wording, so a draft builds
only as `LIVE_DRAFT=1 npm run build` — a local preview whose `out/` carries `out/.live-draft` and
must never be deployed (`ops/deploy-site.ps1` refuses it, `-DeployOnly` included).

Since Sprint 10's kit commit (`ff065e4`, backlog N37, §15) `postbuild` ends with the images gate,
`scripts/images/check-images-out.mjs` (`npm run images:check`), **after** `check-live-out` — last,
always, because `check-live-out` rewrites `out/.live-draft`. A build that shows candidate renderings
runs only as `IMAGES_DRAFT=1 npm run build`; it writes `out/.images-draft` and appends to
`out/.live-draft`, so the deploy script refuses it too. `thresholds.json` → `maxOutBytes` (15 MB)
measures `out/` **without** `out/images/` from that commit on; `perf.mjs` reports `imagesBytes`
beside `outBytes`, bounded by the manifest's `gates.maxTotalBytes` (20 MB). The baseline moved
twice, and only then: at the kit commit (50 `index.html` under `out/`, 48 sitemap URLs,
`images 49`, `imgCount 49`, `imagesBytes 0`, the gate at 46 content routes / 0 images) and at the
install commit, 2026-11-12 (`npm run gate`: `images 168`, `imgCount 168`, `imagesUnsized 0`,
`imagesBytes 11766080` under `gates.maxTotalBytes` 20971520, `outBytes 13522450` without
`out/images/` under `maxOutBytes` 15000000, the gate at 46 content routes / 46 with images and 78
manifest entries approved, 50 `index.html` and 48 sitemap URLs unchanged, still the one known
`content-depth` failure). `qa-build-gate` records both.

**A third move, on branch `redesign` only (the Paper Gate build, N38 — as of 2026-12-14, not live):**
`images 286`, `imgCount 286`, `imagesUnsized 0`, `imagesBytes 12836004` under 20971520 (213 image
files), `outBytes 14514986` under `maxOutBytes` 15000000 — **485014 B of headroom**, because every
card ships in the HTML and the RSC payload (`rscPayloads 49`, 4.44 MB, 30.6 % of the byte budget;
backlog N34 is the lever, raising the cap is the owner's), `images:check` at 46 content routes / 78
approved / 0 candidate, `clientComponents 5`, `ctaElements 152` with `missingDataCta 0`,
`bannedUtilities 0`, `hexLiterals 0`, 50 `index.html` and 48 sitemap URLs unchanged, and
`copy-freeze` at `routesChanged 0` · `wordsAdded 0` over 50 routes (`npm run audit` runs it; a
deliberate, owner-approved copy change re-cuts its baseline with `--write-baseline` in the same
commit). Still only the one known `content-depth` failure. This baseline becomes `main`'s when the
redesign deploys; `qa-build-gate` re-cuts its table then.

---

## 10. Deploy — read this before shipping

**Production is Cloudflare Pages, direct upload via wrangler.** Pushing to `main` publishes
**nothing**: `.github/workflows/deploy.yml`, `public/CNAME` and `public/.htaccess` were deleted
2026-09-06 (ADR 0004, commit `a0e0fe2`). Until then that workflow published a redirect-less copy of
the site to GitHub Pages on every push — a real deployment nobody saw, because the domain stopped
resolving there. There is no second origin now.

Verified 2026-08-16 from live headers (`Server: cloudflare`, `cf-cache-status: DYNAMIC`, Cloudflare's
managed `robots.txt`, no GitHub/Fastly edge headers — the galbath.co.il fingerprint). The roster's
`hosting.target: cloudflare-pages` is right; its `toolkit.notes` "LIVE on GitHub Pages" is stale.

```powershell
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain dangates.co.il -DryRun
powershell -File "c:/Users/robiu/antigravity/Projects/Israeli services sites/ops/deploy-site.ps1" -Domain dangates.co.il -Confirm
```

The script does the drift check, busts the two staleness traps (npm caches `file:` tarballs; Next
caches under `.next/`), gates the output, preserves `out.prev/` for rollback, and logs the deploy.
**Deploying is a production mutation — always ask first.** The `guard-destructive-ops.ps1` hook
blocks `deploy-site.ps1` / `wrangler pages deploy` unless the call carries `-DryRun`, or `-Confirm`
**and** a `# APPROVED: <reason>` marker on the same command — dry run first, every time. It also
blocks force-push, `reset --hard`, recursive deletes and Cloudflare/DNS mutations. See `deploy-dangates`.

**New guides get their real dates at deploy.** A guide's `datePublished` / `dateModified` are
drafting placeholders (the four Sprint 7 guides went live 2026-11-10 with both set to that day; guide 5,
`שער-חשמלי-לא-נסגר`, carries 2026-11-10 as a placeholder, not yet deployed). Before the first deploy
that carries a guide, set both to the real deploy day in the deploy commit — never backdated — and
only then run the dry run (`deploy-dangates`, "Before you deploy").

**Redirects and headers — this repo owns both since 2026-09-06**
([ADR 0004](docs/decisions/0004-redirects-replace-stubs.md), commit `a0e0fe2`).

- **`public/_redirects`** carries **80 real 301 rules** that Cloudflare Pages issues at the edge —
  each of the 36 mapped legacy paths and the 4 location pages retired in `7ed1acd` (owner-actions
  3.6) in both its slashed and bare form, both columns percent-encoded (72 until 2026-11-09). The
  retired pages and the legacy root paths that reached them all land on `/איזורי-שירות/` in one hop.
  It is **generated**: `scripts/gen-redirects.mjs` builds it from `REDIRECTS.md` and runs on
  `prebuild`, so edit the map, never the file. The 37 meta-refresh stubs it replaced are deleted; a
  static asset at a path would shadow its own redirect rule, which is why deleting them was
  mandatory rather than tidy.
- **`public/_headers`** adopts the five headers the Cloudflare zone was already sending (HSTS,
  `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), plus
  `/_next/static/*` immutable caching and a **report-only** CSP around the inline GTM snippet —
  report-only because a static export cannot mint a per-request nonce, and an enforcing `script-src`
  that gets it wrong kills every conversion signal while the pages still look fine. Cloudflare Pages
  **merges** this with the zone rule rather than replacing it, so a header can be emitted twice
  until the owner deletes the zone rule ([docs/owner-actions.md](docs/owner-actions.md) §1.3) — do
  not delete it before `_headers` is confirmed live on `dangates.pages.dev`, which has no zone rules
  in front of it.

`node scripts/audit/edge.mjs` measures both — `redirectRules 80 · stubs 0 · redirectsFile true ·
headersFile true · deadHostArtifacts 0 · foreignStubs 0 · llmsTxt true` as of 2026-11-09. The 72
original rules are live since the 2026-10-12/13 deploys (the three-URL `301` probe passed
2026-11-08); the 8 rules for the retired location pages are live since the 2026-11-12 deploy
(`/locations/קריות/` → `301` to `/איזורי-שירות/`, probed that day).

---

## 11. Commands

| Task                  | Command                                                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dev server            | `npm run dev`                                                                                                                                                                                                                                      |
| Production build      | `npm run build`                                                                                                                                                                                                                                    |
| Lint                  | `npm run lint`                                                                                                                                                                                                                                     |
| Type-check            | `npm run typecheck`                                                                                                                                                                                                                                |
| Format / check        | `npm run format` · `npm run format:check`                                                                                                                                                                                                          |
| Audit the export      | `npm run audit` · `npm run audit -- --scope seo` (`--json`)                                                                                                                                                                                        |
| Audit the environment | `npm run audit:env`                                                                                                                                                                                                                                |
| Full gate             | `npm run gate` (lint → typecheck → format:check → build → audit)                                                                                                                                                                                   |
| Regenerate redirects  | `npm run redirects` (also runs on `prebuild`)                                                                                                                                                                                                      |
| Live draft build      | `LIVE_DRAFT=1 npm run build` — local preview only, never deploy (§14)                                                                                                                                                                              |
| Weekly reminder       | `npm run live:remind` (prints; pushes only with `NTFY_TOPIC`, §14)                                                                                                                                                                                 |
| Images gate           | `npm run images:check` — the postbuild gate on `out/`, 46 content routes (§15; from N37's kit commit)                                                                                                                                              |
| Images coverage       | `npm run images:status` — per slot: approved, candidate, held or missing (§15)                                                                                                                                                                     |
| Images draft site     | `IMAGES_DRAFT=1 npm run build`, then `node scripts/serve-out.mjs` — the local site with candidate renderings at `http://localhost:3000`, the owner's board view; never deployed. `npm run dev:images` cannot serve the Hebrew dynamic routes (§15) |

---

## 12. Scope guardrails

- Implement real UI, sections, or content only when asked. Don't opportunistically redesign.
- Don't add a 15th location or an 8th service until the existing ones pass the doorway test in
  [docs/content-standards.md](docs/content-standards.md) — and never re-add one of the four retired
  in `7ed1acd` (קריות, צפון, דרום, באר שבע) unless the owner reverses owner-actions 3.6.
- Don't add dependencies without a reason that survives "can the platform already do this?"
- Cloudflare zone settings (AI crawler policy, Scrape Shield, cache rules, security headers) are **the
  owner's to change**. Document the exact toggle in [docs/owner-actions.md](docs/owner-actions.md);
  never assume it was done.

---

## 13. Agents, skills, hooks

Three kinds of asset, three jobs: **agents** (`.claude/agents/`) carry judgment and are read-only
unless the roster says _writer_; **skills** (`.claude/skills/`) carry procedure — steps, acceptance bar,
gotchas; **scripts** (`scripts/audit/`) carry measurement, and when a skill and an agent disagree the
script decides. Hooks and `.claude/rules/` make golden rules 1, 2, 7 and 9 mechanical.

- **[docs/agent-roster.md](docs/agent-roster.md) is the routing table** — backlog section → skill →
  writer → reviewer → proving script, plus the model/tool matrix. Start there.
- **Entry points:** `/audit [scope]` (rebuild → `npm run audit` → auditors in parallel →
  `docs/audits/<date>-<scope>.md` → backlog statuses) and `/improve <id>` (route → implement →
  `npm run gate` → reviewers → backlog row). Neither deploys.
- **[docs/README.md](docs/README.md) is the map of the docs layers** (strategy → standards → state →
  operations) and **[docs/implementation-sprints.md](docs/implementation-sprints.md) is the sequenced
  plan** — `/sprint <n>` walks one sprint through `/improve`, gates after every item, and stops at any
  deploy step for the owner's word. The seven standards docs (roster §7) are the bar a change must
  clear; when one disagrees with a skill, check the code and fix the skill.
- **Visual changes** follow the `visual-redesign` skill (spec `docs/design-system.md` written by
  `visual-designer`, decisions in ADR 0007, built by `rtl-frontend-engineer`) and are reviewed by
  `visual-qa-reviewer` from `scripts/audit/shots.mjs` screenshots at 390 / 768 / 1024 / 1440;
  `copy-freeze.mjs` (in `npm run audit` and so in the gate) proves no visible word moved. The
  redesign (N38) is built on branch `redesign` and is not live; it deploys once, on the owner's word.
- **SessionStart** prints the orientation — backlog order, latest audit verdict, tree state, the two
  entry points. Read it before asking where to begin.
- **Writers hand off to reviewers:** copy → `hebrew-editor` → `claims-verifier`; markup →
  `ts-react-reviewer`; guides → `article-auditor`. Never self-review; a live 🔶/⛔ claim is stop-ship.

---

## 14. Live surfaces — the announcement bar, the seasonal card, the updates strip

> **Moved, not deleted (2026-11-16):** the full text of this section is in
> [`docs/live-surfaces.md`](docs/live-surfaces.md), word for word.
> **Read it first before** editing the announcement bar, seasonal card, updates strip, live registers, calendar or kit files, site wording near them, popups, analytics events, or deploying.

Always-on rules (quoted from that file):

- Never edit: `lib/live/**`, `scripts/live/**`, `public/assets/live.js`, `content/live/_calendar*.json`, `live-kit.lock.json` — byte-locked kit copies;
- Both registers need the owner's `approved: "YYYY-MM-DD — who, how"`, or the build fails.
- The number is never typed in them: `{phone}` prints `site.config.json` → `contact`.

## 15. Page images — AI illustrations under one note

> **Moved, not deleted (2026-11-16):** the full text of this section is in
> [`docs/page-images-policy.md`](docs/page-images-policy.md), word for word.
> **Read it first before** adding, replacing, retiring or regenerating page images, image slots, alt text, captions, the images note, watermark, characters, the gallery, or image gates and deploys.

> **Superseded in part (2026-12-14, branch `redesign`, not live):** ADR 0007 replaces decision 5
> (placement) and the no-crop rule — hero pictures, image-led cards, aside figures, swipe rows and
> click-to-enlarge are allowed; the positions table and rendering rules in that file are rewritten for
> them. Everything in the rules below stands.

Always-on rules (quoted from that file):

- A slot with no approved image renders nothing, and a strip below two approved tiles renders nothing, so every page reads correctly before a single image is approved. A figure illustrates; it never replaces a paragraph, and no image is the sole carrier of information.
- Never delete a deployed image file.
- Never invent a caption's claim.
- Illustrations, never evidence.
- Never named, anywhere.
- The logo's bottom-right corner is never covered, and no city picture appears on another city's page (ADR 0007).
