---
name: dangates-architecture
description: Start-here orientation for dangates.co.il — the roster → site.config.json → lib/site-config.ts → lib/content.ts / lib/posts.ts → routes data flow, the file map, static-export constraints (no headers, redirects, middleware or API routes), the Hebrew dynamic-route matcher, the generated public/_redirects 301s that replaced the meta-refresh stubs in 2026-09 (ADR 0004), the npm scripts including audit / audit:env / gate, the deploy truth, and the environment map (19 agents, 30 skills, 7 hooks, 4 rules, the audit scripts, the docs layer map, /audit, /improve and /sprint). Use at the start of any task in this repo, or when unsure where content, routes, metadata or business facts come from. Triggers: "where does X live", "how is this site built", "orient me", "architecture", "why is this not working in production", "איפה זה יושב", "איך האתר בנוי".
---

# dangates.co.il architecture

דן שערים חשמליים — electric gate repair and installation. Hebrew RTL marketing site, 48 sitemap URLs
(as of 2026-12-14), Next.js 14 App Router compiled to static HTML, Cloudflare Pages. Read this before changing
anything; the SessionStart hook (`.claude/hooks/session-context.ps1`) has already printed the backlog
order, the latest audit verdict and the two entry points — start from those.

> **Redesign status (2026-12-14):** the "Paper Gate" redesign (backlog N38, Sprint 11, ADR 0007, spec
> `docs/design-system.md`) is built on branch `redesign` and is **not live** — production still serves
> the pre-redesign site, and the one deploy waits on the owner's word. On that branch the look is flat
> and light (`paper` tokens), pictures lead the cards, and `scripts/audit/copy-freeze.mjs` proves no
> visible word moved. Work on any visual change starts at `/visual-redesign`.

## The stack, and what it forbids

Next **14.2** · React **18** · TypeScript strict + **`noUncheckedIndexedAccess`** · Tailwind **v4**
(CSS-first `@theme` in `app/globals.css` — **no `tailwind.config.ts`**) · `lucide-react` ·
`cn()` from `clsx` + `tailwind-merge` ·
`@ishub/site-kit` (vendored tarball of raw TS, hence `transpilePackages`). Flat layout, alias `@/*`.

`next.config.mjs`: `output: "export"` · `trailingSlash: true` · `images: { unoptimized: true }` ·
`transpilePackages: ["@ishub/site-kit"]`. The export **forbids** `headers()`, `redirects()`,
`rewrites()`, middleware, API routes, ISR and server actions. If a task seems to need one, the answer is at the edge (`public/_headers`,
`public/_redirects`, a zone rule) — never in Next.

> `next.config.mjs` names the real target since 2026-09-06 (N7, commit `a0e0fe2`): Cloudflare Pages
> via a `wrangler` upload of `out/`. It claimed a cPanel/Apache docroot until then — `/deploy-dangates`.

## Data flow — the thing to internalise

```
Israeli services sites/roster/sites/dangates.json   ← EDIT HERE for NAP, brand, schema, analytics, images
        │  (ops sync)
        ▼
site.config.json          SiteManifest             ← NEVER edit directly (deny list + guard hook)
        │
        ▼
lib/site-config.ts        manifest (= parseManifest() from lib/manifest.ts) · siteConfig · services[7]
        │                 locations[14] (slug · name · kind · prefixed · updated) · staticPages (12, /תודה/ noindex)
        │                 telHref · whatsappHref()
        ├─► lib/content.ts   serviceCards · serviceMeta · differentiators · processSteps · trustStats
        │                    priceRows · faqs · reviews = [] + REVIEW_SOURCE_URL = null (gated)
        │                    aboutValues · aboutSections · navItems
        ├─► lib/posts.ts     posts[11] on the flat PostBlock {type:"h"|"p"|"li"; text} — untrusted
        ├─► lib/service-depth.ts  serviceDepth ← content/services/<slug>.ts (Sprint 5)
        ├─► lib/city-content.ts   cityContent  ← content/locations/<slug>.ts (Sprint 6)
        ├─► lib/nearby.ts         nearbyPairs · nearby() — the location mesh (Sprint 6)
        ├─► lib/page-content.ts   ← content/pages/*.ts — /שירותים/, /איזורי-שירות/, /אודות/ (Sprint 6)
        ├─► lib/jsonld.ts    the JSON-LD builders: one @graph per page (since Sprint 2, 2026-11-08)
        ├─► lib/authors.ts   empty Author registry — no person is coming
        ├─► lib/nav.ts       headerMenus (every service / location) · headerLinks — the one-hop header (Sprint 6.5)
        ├─► lib/toc.ts       buildToc() — the build-time TOC past 900 words and 4+ H2s (Sprint 8.1)
        ├─► lib/images.ts    placements · slots · eagerIdOf ← content/images/{plan,manifest,notice}.json (N37)
        ├─► lib/card-images.ts  cardImageFor(route, href) — the picture a link card shows, or none (N38)
        ▼
app/**/page.tsx  →  components/{ui,layout,marketing,forms,article,engagement,live,images}/**
```

**Identity and NAP go up to the roster. Wording goes in `lib/content.ts`. Article bodies go in
`lib/posts.ts`. Layout goes in components.** A phone number, city or service name typed into JSX is a
bug (`.claude/rules/content-data.md`, `rtl-markup.md`). The site has **no street address** — the
manifest carries none; do not invent one. The manifest's `schema.areaServed` reads
`"מרכז הארץ והאזורים שמופיעים באתר"` since the roster sync `8e8843d` (B5, owner-actions 3.6,
2026-11-09; it said "ופריסה ארצית" until then), and since Sprint 2 the graph emits the published
locations instead — 14 since `7ed1acd` retired קריות, צפון, דרום and באר שבע. `site.config.json` is
bundled whole into the client JS, so any roster string ships under `out/_next/static/` — "פריסה
ארצית" there is 0 now; the roster `shortPitch` was cleared of its claims in `ad2f1ab`.

**The service depth model is built** (Sprint 5, `225ff45`): `lib/service-depth.ts` types, assembles
and checks `serviceDepth`, one module per service in `content/services/<slug>.ts` — `/new-service`
describes it. **The location model is built** (Sprint 6, `7c3f2db`): `kind` / `prefixed` /
per-entry `updated` on every `locations` entry, `cityContent` in `lib/city-content.ts` from one
module per location in `content/locations/<slug>.ts`, and the `nearbyPairs` mesh in `lib/nearby.ts`
— `/new-city` describes it; the indexes, `/אודות/`, `/blog/`, `/צור-קשר/` and the hub read
`content/pages/*.ts` through `lib/page-content.ts`. **The guides hub is built** (Sprint 7,
`89439b7`, 2026-11-09; not deployed): the typed block model in `lib/guide-types.ts`, the registry
and reverse index in `lib/guides.ts` with its module-load throws, one module per guide in
`content/guides/<slug>.ts` (five since `c457c31`), `app/מדריכים/` and `components/article/` — ADR 0002/0003,
`/new-guide` describes it. `/llms.txt` is generated by `app/llms.txt/route.ts` from `lib/llms.ts`.
Nothing on the layout is planned-but-unbuilt now. (`lib/jsonld.ts` and `lib/authors.ts` were built
in Sprint 2, 2026-11-08.)

## Routes — 48 URLs in the sitemap (as of 2026-12-14; 46 from `7ed1acd`, plus `/גלריה/`)

| Route                                                                                                | Source                             | Count |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------- | ----- |
| `/`                                                                                                  | `app/page.tsx`                     | 1     |
| `/שירותים/` `/איזורי-שירות/` `/מחירון/` `/אודות/` `/צור-קשר/` `/מדיניות-פרטיות/` `/הצהרת-נגישות/`    | Hebrew-named dirs under `app/`     | 7     |
| `/גלריה/` — the renderings gallery (N37; 14 tiles that link to the full file on the redesign branch) | `app/גלריה/page.tsx`               | 1     |
| `/מדריכים/` · `/מדריכים/{slug}/` — the guides hub (Sprint 7, ADR 0002)                               | `app/מדריכים/page.tsx` · `[slug]/` | 1+5   |
| `/services/{slug}/`                                                                                  | `app/services/[service]/page.tsx`  | 7     |
| `/locations/{slug}/`                                                                                 | `app/locations/[city]/page.tsx`    | 14    |
| `/blog/` · `/blog/{slug}/`                                                                           | `app/blog/page.tsx` · `[slug]/`    | 1+11  |
| `/תודה/` — `noindex`, **not** in the sitemap (since 2026-11-08, §8.3)                                | `app/תודה/page.tsx`                | +1    |
| `/llms.txt` — a generated text route, not a page; not in the sitemap (Sprint 7, §6.5)                | `app/llms.txt/route.ts`            | +1    |

The taxonomy is mixed — pure Hebrew top-level paths, English container segments with Hebrew slugs for
the three silos. It is the live URL scheme and it stays. `/איזורי-שירות/` would spell correctly as
`אזורי`; it is the **live** slug (golden rule 3) — not a cleanup task.

`staticPages` in `lib/site-config.ts` is the registry of the static routes — eleven indexable since the hub joined in Sprint 7 and the gallery in N37, plus the `noindex` `/תודה/` (§1.4, done 2026-09-06; `staticRoutesRegistered 12` as of 2026-12-14): `app/sitemap.ts` derives from it and from the guides registry (`guideList`, since `89439b7`), and `links.mjs` cross-checks it against the `app/` tree, so a new route cannot be silently absent.

## The Hebrew dynamic-route trap

Params arrive **percent-encoded** during static export. Both silo routes match with
`decodeURIComponent(param).normalize("NFC")` (`findCard` in `app/services/[service]/page.tsx`,
`findLocation` in `app/locations/[city]/page.tsx`) — copy that line. A new Hebrew dynamic route that skips `decodeURIComponent` + `normalize("NFC")` **404s in
production**. Separately, `next dev` (14.2.35, `output: "export"`) answers every Hebrew dynamic route with a 500 ("missing param … in generateStaticParams()"), so preview those pages from a build: `npm run build`, then `node scripts/serve-out.mjs`. The same concern drives `app/sitemap.ts` (`encodeURI`, so `<loc>` equals the
canonical byte for byte) and the schema `url` fields (`/schema-structured-data`, §4.7).

## Redirects — real 301s from generated `public/_redirects`

`public/_redirects` carries **80 Cloudflare Pages 301 rules**, both columns percent-encoded, covering
36 legacy paths and the 4 location pages retired in `7ed1acd` (72 before) in both their slashed and bare form (Pages matches a source literally, and this
export ships nothing at a bare path). It is **generated**: `scripts/gen-redirects.mjs` builds it from
`REDIRECTS.md` and runs on `prebuild`, writing only on a real change so a rebuild cannot trip the
audit's staleness guard (N12). Edit the map, then `npm run redirects` — never the file.

`public/_headers` sits beside it and carries the five security headers plus a report-only CSP.

Until 2026-09-06 this worked the other way: 37 meta-refresh stubs at `public/<old-path>/index.html`,
a GitHub Pages workaround that returned 200 with `noindex` **and** a canonical, stripped `gclid`/`utm`
(§13.3) and added 45 % to the crawlable URL count. **ADR 0004** replaced them in commit `a0e0fe2`;
the stub directories, the Houston stub (N4), `deploy.yml`, `CNAME` and `.htaccess` are all deleted.
The `public/**/index.html` deny rule stays anyway, so the pattern cannot come back. Procedure:
`/web-security-headers`; proof: `edge.mjs` → `redirectRules 80 · stubs 0 · redirectsFile true ·
headersFile true · deadHostArtifacts 0` (2026-11-09). The first 72 are live since the 2026-10-12/13
deploys; the 8 for the retired location pages since the 2026-11-12 deploy (`/locations/קריות/` → `301`, probed that day).

## What `@ishub/site-kit` gives you

| Subpath        | Symbols                                                                                 | Used here                                                                                                                                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./contact`    | `telHref`, `whatsappHref`, `phoneDisplay`                                               | yes                                                                                                                                                                                                                                       |
| `./seo`        | `localBusinessJsonLd`, `serviceJsonLd`, `faqJsonLd`, `breadcrumbJsonLd`, `jsonLdScript` | yes — wrapped by `lib/jsonld.ts`; `PageHeader` emits each page's one `@graph` with its `BreadcrumbList` (47 pages as of 2026-12-14); never add a second                                                                                   |
| `./analytics`  | `gtmHeadSnippet`, `gtmNoScriptSrc`, `trackEvent`                                        | yes — the init script in `<head>`, the `<noscript>` iframe in `<body>` (`app/layout.tsx`, §13.1 ✅)                                                                                                                                       |
| `./media`      | `mediaUrl`, `srcsetFor`, `ogImageMeta`, `preloadPropsFor`                               | only `ogImageMeta`                                                                                                                                                                                                                        |
| `./components` | `SiteImage` (Cloudflare `/cdn-cgi/image` srcset, compile-time `alt`)                    | the header logo only (`6407f83`) and the OG card; the content images are AI renderings through `components/images/Figure.tsx` (N37, `page-imagery`; `ImageCard`, `FieldStrip` and `TeamMosaic` on the redesign branch), never `SiteImage` |

Schema reality (`node scripts/audit/schema.mjs`, 2026-11-08): 0 failures, 0 warnings. Every content
page emits one `@graph` built by `lib/jsonld.ts`; the business node is on every page that references
it; `WebSite` on `/`; `Service` on the 7 services and the 14 locations; `CollectionPage` / `AboutPage` /
`ContactPage` / `WebPage` on the statics; `BlogPosting` via `articleJsonLd`; every schema URL
percent-encoded (Sprint 2, `02a3144` `d8edb28` — not deployed yet). Target graph: `docs/schema-graph.md`.

## Commands

| Task                                | Command                                                                                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ | ------- | --- | -------- | ---- | -------------- |
| Dev · build · lint · types · format | `npm run dev` · `build` · `lint` · `typecheck` · `format` / `format:check`                                        |
| Clean rebuild                       | `node -e "require('fs').rmSync('.next',{recursive:true,force:true})" && npm run build` (`rm -rf` is hook-blocked) |
| Audit the export                    | `npm run audit` · `npm run audit -- --scope seo                                                                   | schema | content | cro | security | perf | a11y`·`--json` |
| Audit the environment               | `npm run audit:env` (dead citations, frontmatter, hooks, deny set, roster parity)                                 |
| Full gate                           | `npm run gate` — lint → typecheck → format:check → build → audit                                                  |
| Regenerate redirects                | `npm run redirects` — rewrites `public/_redirects` from `REDIRECTS.md`; also runs on `prebuild`                   |

`npm run audit` refuses a stale `out/` (N12) and exits with the failure count. Until Phase 1 lands the
bar is **no failure absent from the latest `docs/audits/` report** — the known-baseline table lives in
`/qa-build-gate`. There is **no `image:optimize` script and no `assets/` directory** on this site; the
content images are the Media Studio `page-images` toolkit's output under `public/images/`, gated by
`scripts/images/check-images-out.mjs` in `postbuild` (N37; `docs/page-images-policy.md`, summarised in CLAUDE.md §15).

## Environment map — `.claude/` and `docs/`

Three asset kinds, three jobs: **agents** carry judgment (read-only unless the roster says writer),
**skills** carry procedure, **scripts** carry measurement — and when a skill and an agent disagree,
the script decides. `docs/agent-roster.md` is the routing table (backlog § → skill → writer →
reviewer → proof script); `npm run audit:env` checks every name below exists.

- **Agents (19, `.claude/agents/`)** — auditors: `seo-auditor`, `schema-auditor`, `local-seo-strategist`,
  `aeo-geo-strategist`, `eeat-trust-auditor`, `perf-a11y-auditor`, `security-auditor`,
  `ts-react-reviewer`, `cro-engagement-auditor`; reviewers: `hebrew-editor`, `claims-verifier`,
  `article-auditor`, `image-qa-reviewer` (the renderings against the HARD/SOFT codes, the manifest
  against `public/` and `out/`), `visual-qa-reviewer` (the built pages as screenshots); docs-only editors:
  `keyword-researcher`, `visual-designer` (only `docs/design-system.md`); writers: `hebrew-copywriter`,
  `rtl-frontend-engineer`, `image-art-director` (the slot plan and the words around the images — never
  approves, never generates). Writers hand copy to `hebrew-editor` → `claims-verifier`, markup to
  `ts-react-reviewer` and image words to `image-qa-reviewer`; nobody self-reviews.
- **Skills (30, `.claude/skills/`)** — commands: `/audit [scope]`, `/improve <id>`, `/new-guide`,
  `/sprint <n>`; gates: `qa-build-gate`, `deploy-dangates`; orientation: this one; page families:
  `new-city`, `new-service`, `new-article`, `content-hub`, `internal-linking`; SEO/schema:
  `seo-metadata`, `schema-structured-data`, `local-seo-il`, `aeo-answer-content`, `keyword-research`,
  `eeat-build`; UX/CRO: `conversion-cro`, `engagement-ux`, `tracking-analytics`; images:
  `page-imagery` (doctrine — AI renderings under one note and how they are presented, `docs/page-images-policy.md`, ADR 0006 and 0007), `page-images-pipeline`
  (the Media Studio toolkit, `--site dangates`), `site-images` (the catalog path for the OG card and
  the header logo only);
  quality: `hebrew-rtl` (mandatory), `responsive-accessibility`, `performance-web-vitals`,
  `web-security-headers`; redesign: `visual-redesign` (N38, the procedure for any visual change);
  locale: `i18n-locale-architecture` (why not English yet; the architecture
  if it ships).
- **Hooks (7, `.claude/hooks/`)** — PreToolUse: `guard-protected-paths.ps1`, `secret-scan.ps1`
  (Edit/Write), `guard-destructive-ops.ps1` (Bash/PowerShell); PostToolUse: `post-edit-lint.ps1`,
  `audit-logger.ps1`; SessionStart: `session-context.ps1`; Stop: `format-changed.ps1`.
- **Rules (4, `.claude/rules/`)** — `protected-files.md` (always), `rtl-markup.md` (`*.tsx` under
  `app/`, `components/`), `content-data.md` (`lib/content.ts`, `lib/posts.ts`, `lib/site-config.ts`,
  `content/**`), `schema-jsonld.md` (`app/**/page.tsx`, `PageHeader.tsx`, `lib/jsonld.ts`).
- **Scripts (`scripts/audit/`)** — `run-all.mjs` + `titles`, `links`, `content-depth`, `schema`,
  `cta-coverage`, `claims-grep`, `spam-grep`, `rtl-lint`, `a11y`, `perf`, `edge`, `images`,
  `copy-freeze` (no visible word moved against `fixtures/copy-freeze-baseline.json`, N38), `env-doctor`
  — 14 checks in `run-all.mjs` as of 2026-12-14 — plus `gsc-ingest` and `shots` (screenshots and lab
  LCP at 390 / 768 / 1024 / 1440, outside `run-all`); `thresholds.json`, `claims.json`. Roster §4 maps
  scope → script. `scripts/redesign/card-reuse-rows.mjs` is the one-shot generator of the card rows (run).
- **Workflow** — `.claude/workflows/site-audit.js` (`/site-audit`), the deterministic engine behind `/audit`.
- **Docs** — `README.md` is the layer map (strategy → standards → state → operations). Strategy:
  `seo-geo-aeo-strategy.md` · `growth-roadmap.md`. Standards: `content-standards.md` ·
  `keyword-map.md` · `schema-graph.md` · `event-taxonomy.md` · `eeat-and-trust.md` ·
  `ux-cro-security.md` · `performance-guidelines.md` · `accessibility-and-i18n.md` ·
  `mobile-ux-and-personalization.md` · `data-tracking-infrastructure.md` · `design-system.md` (the
  Paper Gate spec, N38) · `page-images-policy.md` · `live-surfaces.md`. State:
  `business-facts.md` (the one file an agent may not fill in) · `optimization-backlog.md` (the work,
  with statuses) · `audits/` (dated `/audit` reports) · `rank-tracking.md` · `competitors.md`.
  Operations: `implementation-sprints.md` (the sequenced plan) · `agent-roster.md` (routing; §7 maps
  each standards doc to its skill, agent and script) · `owner-actions.md` · `content-calendar.md` ·
  the Cloudflare and GBP runbooks · `decisions/` (ADRs 0001–0007).
- **Entry points** — `/audit [scope]`: rebuild → `npm run audit` → auditors in parallel → dated
  report → backlog statuses. `/improve <id>`: route via the roster → implement → `npm run gate` →
  reviewers → backlog row. `/sprint <n>`: one sprint of `implementation-sprints.md` → `/improve`
  per id → gate after every item → `/audit`. None of the three deploys.

## Protected paths — enforced, not advisory

`site.config.json` · `out/` · `out.prev/` · `.next/` · `vendor/` · `node_modules/` ·
`public/**/index.html` are denied for Edit/Write (settings deny list + `guard-protected-paths.ps1`);
force-push, `reset --hard`, `git clean`, `rm -rf`, deploys and Cloudflare calls are blocked without
`-DryRun` or `-Confirm` + `# APPROVED:`. A block points at the real source: `.claude/rules/protected-files.md`.

## Deploy, and where to go next

**Cloudflare Pages, direct upload via wrangler** (`ops/deploy-site.ps1 -DryRun`, then `-Confirm` with
the approval marker — `/deploy-dangates`). Pushing to `main` publishes **nothing** — the GitHub Pages
workflow, `CNAME` and `.htaccess` were deleted 2026-09-06 (ADR 0004), so there is no second origin. Zone settings are owner-only (`docs/owner-actions.md` §1,
`docs/cloudflare-runbook.md`). Backlog id in hand → `/improve <id>`; no id → `docs/agent-roster.md`
§3 "ask → route"; writing markup → `/hebrew-rtl` first, always; shipping → `/qa-build-gate` then
`/deploy-dangates`.
