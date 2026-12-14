> **Moved here from `CLAUDE.md` on 2026-11-16, word for word — nothing was changed or dropped.**
> `CLAUDE.md` loads into every chat and every helper, so long reference sections now live in `docs/`.
> `CLAUDE.md` §14 keeps the heading, a short binding summary and a link to this file.
> Section numbers (§N) below still refer to `CLAUDE.md`.

## 14. Live surfaces — the announcement bar, the seasonal card, the updates strip

Fleet live-kit, canonical in `../3locksmiths.co.il/fleet/live-kit/` — read its README. Owner
decisions: **2026-10-11** every fleet site gets the bar, the card and the strip, the card
overriding this site's written no-popup rules; **2026-10-12** the card on all ten sites, under the
3locksmiths pilot's rules, at all hours, and ONE shared GTM trigger for the fleet. Every page
carries a thin bar above the sticky header (in flow, **not** sticky — it scrolls away) whose line
is chosen **before first paint** by the Israeli calendar — memorial days and fasts silence it,
Shabbat and chag silence the seasonal lines — and by the fleet status switch
(`https://imgquarry.com/status/fleet.json`: quiet / reduced / off; unreadable = fail closed). One
seasonal card, a native `<dialog>`: never on a page reached from search, on the 2nd page of a visit
(after 4 s) or after 20 s plus a scroll on the first, once per 14 days, never on calm or no-card
pages, never while the mobile menu is open or a form field has focus; on a phone a bottom sheet
that stops 16px above the sticky call bar. The homepage shows an updates strip after the trust bar;
it hides itself 45 days after the newest item and never moves the sitemap `<lastmod>`.

- **Edit here:** `content/live/_campaigns.mjs` (the lines, their windows, the card) and
  `content/live/_updates.mjs` — wording only from sentences the site already shows, each quoted in
  `source` (`check-live-register` checks the quote is still in its file and, through
  `pageOfSource`, that a tip links to the page carrying it; `check-live-out` proves the built page
  shows it). Nothing 🔶 from [docs/business-facts.md](docs/business-facts.md): this site's own pages
  carried many 🔶 claims (24/7, אחריות מלאה, ניסיון רב, פריסה ארצית, שירות מהיר) until Sprint 4
  softened them (2026-11-08), the roster `shortPitch` until `ad2f1ab` and the manifest `areaServed`
  until `8e8843d` (both 2026-11-09, the last one B5) — and the lines still quote only the blog's maintenance and
  troubleshooting advice — no price, warranty, speed, hours,
  availability, coverage, credentials, staff, counts or reviews. Calm / no-card pages and this
  site's own ⛔ claim stems: `live.config.mjs` (mutation-tested — re-test after any edit). Both
  registers need the owner's `approved: "YYYY-MM-DD — who, how"`, or the build fails.
- **The one exception to §5's "wording goes in `lib/content.ts`":** the registers are fleet data
  checked by their own gates. The number is never typed in them: `{phone}` prints
  `site.config.json` → `contact`.
- **Never edit:** `lib/live/**`, `scripts/live/**`, `public/assets/live.js`,
  `content/live/_calendar*.json`, `live-kit.lock.json` — byte-locked kit copies;
  `scripts/live/check-live-copy.mjs` fails the build if they change. Fix the kit upstream and
  re-sync (`node fleet/live-kit/sync.mjs ../dangates.co.il` from 3locksmiths.co.il).
- **Wiring:** `<LiveHead/>` first in `<head>`, `<LiveTopBar/>` directly before `<Header/>`,
  `<LiveDialogs/>` last in `<body>`, `<LiveUpdates/>` after `<TrustBar/>`,
  `suppressHydrationWarning` on `<html>`, `lib/live/live-core.css` imported after `globals.css`; the
  404 marks itself calm (`<div data-live-calm-page hidden />` in `app/not-found.tsx`); the open
  mobile menu carries `data-live-block` (`MobileMenu.tsx`, since Sprint 3 split it out of `Header`),
  and so does an open header disclosure (`DesktopNav.tsx`, since `fd72698`). The `--live-*` colours and the 992–1023px
  band override close `app/globals.css`: this site's mobile layout runs to 1023px (Tailwind `lg`),
  so in that band the bar follows the phone rule (closed on evergreen days, calm pages and the 404)
  and the card stops above the sticky call bar; the evergreen line shows from 1024px.
  `https://imgquarry.com` is in the report-only CSP `connect-src` (`public/_headers`).
- **Gates:** `prebuild` = `gen-redirects` → `check-live-copy` → `check-live-register` →
  `check-live-schedule`; `postbuild` = `check-live-out` (the built pages must carry exactly what the
  registers say). `scripts/audit/links.mjs` strips the bar and the card as chrome (they are on every
  page). The known baseline holds with them: 26 audit failures before and after (2026-10-12). The
  export grows by about 1.15 MB — ≈16.6 KB per HTML page and ≈7.8 KB per RSC payload, every line
  printed in both — inside `thresholds.json` → `maxOutBytes` (15 MB since 2026-11-11, the owner's
  limit, raised from 13 MB on 2026-11-10; `perf.mjs` → `outBytes` 12905638, as of 2026-11-11).
  From N37's kit commit `maxOutBytes` measures `out/` without `out/images/` (`outBytes` 13522450
  at the install, 2026-11-12); `imagesBytes` (11766080 at the install) is reported beside it and
  bounded by the manifest's `gates.maxTotalBytes` (20 MB), §15.
- **Reminder:** `.github/workflows/remind.yml` runs `scripts/live/check-reminders.mjs` every Sunday
  and pushes to the owner's phone only when THIS site needs something; red without the
  `NTFY_TOPIC` secret; a schedule runs only from the default branch on GitHub.
- **Analytics:** the card's `surface_view` / `surface_dismiss` events and the live-kit's `data-cta`
  values are in [docs/event-taxonomy.md](docs/event-taxonomy.md).
- **Popups:** `engagement-ux`, `conversion-cro`, `cro-engagement-auditor`,
  [docs/mobile-ux-and-personalization.md](docs/mobile-ux-and-personalization.md) §3–§4,
  [docs/data-tracking-infrastructure.md](docs/data-tracking-infrastructure.md) §3.1 and
  [docs/agent-roster.md](docs/agent-roster.md) banned them; each now records the owner's exception
  for this one card, dated.
- **Answered 2026-10-12 (owner, fleet wording sign-off page):** the wording is approved as drafted
  (fingerprint `4d0513a5efd6`; the self-help evergreen line kept); the wartime line "פועלים בכפוף
  להנחיות פיקוד העורף" is **confirmed** for this business; the card may show at all hours and the
  fleet keeps ONE shared GTM trigger; the updates strip ships as is (it hides itself 45 days after
  its newest item); WhatsApp goes to `+972556601006`, the owner's own (072-2587772 is not on
  WhatsApp) — synced from the roster into `site.config.json` the same day. The kit is committed
  upstream and re-synced (`live-kit.lock.json` → `cf3a5460aa8b`, clean). **The blog posts' flagged
  claims** (OK for now, fixed later, the owner said): fixed in `1796ee7` (backlog §7.2 ✅) — the two
  superlatives, the experience line ("צוות מנוסה עם ניסיון רב בתחום") and the three team /
  guarantee sentences (`הצוות המומחה`, `צוות דן שערים`, "…לפתור את הבעיה במהירות"), with no
  register-quoted sentence touched (live-out: 13 quoted pieces shown). 4F (`9195c9b`, 2026-11-09)
  rewrote the speed phrases on `שער-חשמלי-חוסך-זמן` and `שער-חשמלי-שעובד-כמו-חדש`, again with
  live-out showing all 13 pieces. **Still open:** one unclocked "שירות מהיר ואמין" on
  `שער-חשמלי-לא-מגיב` — allowed by eeat-and-trust §1.4, left for the post rewrites (Sprint 7.3,
  owner-actions 3.8); and the privacy page — rewritten 2026-11-08
  (`68a4a7f`) to name the status-file read and the four browser-storage values, its copy signed
  off (`fba5957`); backlog §8.2 stays PARTIAL on B2 and B10 only.
- **Amended 2026-11-11 (owner, in chat):** the winter power-cut line «הפסקת חשמל? יש שחרור ידני —
  בזהירות» became «הפסקת חשמל? לא כל שער משחררים ביד», after the owner's safety-only fix to the post it
  quoted (backlog N36); `check-live-out` now shows 12 quoted pieces.
- **Before the first deploy (owner, in the kit README's order):** add the three origins (apex, www, `.pages.dev`) to the status switch's CORS list — without it the
  switch is unreadable here and every seasonal line and the card stay off; widen the one shared GTM
  trigger `CE - popup events (3locksmiths)` to this hostname; `gh secret set NTFY_TOPIC -R
robiuzan/dangates.co.il`; then deploy (`deploy-dangates`, dry run first).

---
