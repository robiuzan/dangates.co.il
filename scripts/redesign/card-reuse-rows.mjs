/**
 * card-reuse-rows.mjs — the one-shot generator of the card reuse rows (design-system §7.3, §7.5, §7.6).
 *
 * A card that links to another page shows a picture only where content/images/plan.json carries a
 * `generated` reuse row on the route that renders the card; `cardImageFor()` reads it back by the
 * entry's own page. This script writes those rows for one scope at a time, from the same data the
 * page renders its cards from, so the rows and the page cannot drift:
 *
 *   --scope services        the related-service and related-guide cards of the 7 service pages
 *   --scope guides          the related-service and "more guides" cards of the 5 guide pages (§6.3)
 *   --scope services-index  the 7 service cards of /שירותים/ (§6.5)
 *   --scope areas-index     the 14 city cards of /איזורי-שירות/ (§6.6)
 *   --scope blog-index      the "thumb" cards of /blog/ — one per post's main (§6.7)
 *   (/מדריכים/ needs no rows: the image gate places each guide lead's thumb there by itself)
 *
 * Rules (§7.3 + §7.5):
 *   - slot "generated", row shape { route, slot, order, of, priority: false, caption: false };
 *   - `order` continues the route's page-wide unique orders (after every existing placement on it);
 *   - a service card shows the target service's "-work"; when the page already shows that entry,
 *     its "-detail"; the barrier never shows "-detail" (a text card instead);
 *   - a guide card shows the guide's lead entry;
 *   - NEVER an entry the page already shows (its own slots, its reuse rows, rows added above);
 *   - NEVER a card row for an entry without a thumb (a text card instead);
 *   - rows are written in display order: related services (declared order), then guides (the
 *     registry order: newest first, ties on slug — lib/guides.ts `guideList`).
 *
 * Re-runnable: the `generated` reuse rows of the scope's routes are dropped and rebuilt, nothing
 * else in plan.json moves. Afterwards, from Media Studio: `plan lint`, then `stage --only <ids>`
 * (dry run first) — the printed `--only` list is the reused entry ids.
 *
 * Usage: node scripts/redesign/card-reuse-rows.mjs --scope <scope> [--dry-run]
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const PLAN = path.join(ROOT, "content", "images", "plan.json");
const MANIFEST = path.join(ROOT, "content", "images", "manifest.json");

const args = process.argv.slice(2);
const scopeIdx = args.indexOf("--scope");
const scope = scopeIdx >= 0 ? args[scopeIdx + 1] : undefined;
const dryRun = args.includes("--dry-run");

const SCOPES = ["services", "guides", "services-index", "areas-index", "blog-index"];
if (!SCOPES.includes(scope)) {
  console.error(
    `usage: node scripts/redesign/card-reuse-rows.mjs --scope <${SCOPES.join("|")}> [--dry-run]`,
  );
  process.exit(2);
}

const plan = JSON.parse(readFileSync(PLAN, "utf8"));
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const entryById = new Map(manifest.images.map((e) => [e.id, e]));

/** Strings of a `key: [ "a", "b" ]` array literal in a content module. */
function stringArray(source, key) {
  const m = new RegExp(`\\b${key}:\\s*\\[([^\\]]*)\\]`).exec(source);
  if (!m) throw new Error(`no ${key} array`);
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}
function read(rel) {
  return readFileSync(path.join(ROOT, rel), "utf8");
}

// Services in data order = the order of the `-work` slots in the plan (matches lib/site-config).
const serviceSlugs = plan.slots
  .filter((s) => /^services-[a-z]+-main$/.test(s.id))
  .map((s) => ({ key: s.id.split("-")[1], slug: s.service, route: s.route }));

// The picture faces of each service: its own -work and -detail entries.
const faceOf = new Map();
for (const { key, slug } of serviceSlugs) {
  faceOf.set(slug, {
    work: entryById.get(`services-${key}-work`),
    detail: entryById.get(`services-${key}-detail`),
    key,
  });
}

// Guides: slug, publication date (for the registry order), declared services, lead entry.
const guideSlugs = plan.slots.filter((s) => s.slot === "lead");
const guideFiles = [];
for (const lead of guideSlugs) {
  const slug = lead.route.split("/").filter(Boolean)[1];
  const src = read(`content/guides/${slug}.ts`);
  const date = /datePublished:\s*"([^"]+)"/.exec(src)?.[1] ?? "";
  guideFiles.push({
    slug,
    date,
    services: stringArray(src, "relatedServices"),
    lead: entryById.get(lead.id),
    route: lead.route,
  });
}
guideFiles.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

/** `relatedGuides` of lib/guides.ts: guide slug -> the guide slugs its page lists, in declared order. */
function relatedGuidesMap() {
  const src = read("lib/guides.ts");
  const start = src.indexOf("export const relatedGuides");
  const body = src.slice(start, src.indexOf("};", start));
  const map = new Map();
  for (const m of body.matchAll(/"([^"]+)":\s*\[([^\]]*)\]/g))
    map.set(
      m[1],
      [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]),
    );
  return map;
}

/** The entry ids a route shows besides its own card rows: plan slots, plan reuse, manifest. */
function shownOn(route) {
  const ids = new Set();
  for (const s of plan.slots) if (s.route === route) ids.add(s.id);
  for (const r of plan.reuse)
    if (r.route === route && r.slot !== "generated" && r.slot !== "thumb") ids.add(r.of);
  for (const e of manifest.images)
    for (const p of e.placements)
      if (p.route === route && p.slot !== "generated" && p.slot !== "thumb")
        ids.add(e.id);
  return ids;
}
/** Every order already taken on a route, by any plan row except the card rows being rebuilt. */
function usedOrders(route, keptReuse) {
  const orders = [];
  for (const s of plan.slots) if (s.route === route) orders.push(s.order);
  for (const r of keptReuse) if (r.route === route) orders.push(r.order);
  return orders;
}

// ── the scope: which routes it owns, which existing rows it drops, which rows it writes ────────
const CARD_SLOT = scope === "blog-index" ? "thumb" : "generated";
const scopeRoutes = new Set();
if (scope === "services") for (const s of serviceSlugs) scopeRoutes.add(s.route);
if (scope === "guides") for (const g of guideFiles) scopeRoutes.add(g.route);
if (scope === "services-index") scopeRoutes.add("/שירותים/");
if (scope === "areas-index") scopeRoutes.add("/איזורי-שירות/");
if (scope === "blog-index") scopeRoutes.add("/blog/");

// /blog/ already carries three hand-made thumb rows (the posts whose own main is a blog-*-main
// entry); they stay exactly as they are, and a re-run rebuilds only the rows after them.
const handMade = (r) => scope === "blog-index" && r.of.startsWith("blog-");
const kept = plan.reuse.filter(
  (r) => !(scopeRoutes.has(r.route) && r.slot === CARD_SLOT && !handMade(r)),
);
const dropped = plan.reuse.length - kept.length;

const rows = [];
const fallbacks = [];
const reusedIds = new Set();

/** An adder for one route: appends rows in display order, after the route's existing orders. */
function routeAdder(route) {
  const shown = shownOn(route);
  let order = Math.max(0, ...usedOrders(route, kept)) + 1;
  return {
    shown,
    add(of) {
      rows.push({
        route,
        slot: CARD_SLOT,
        order: order++,
        of,
        priority: false,
        caption: false,
      });
      shown.add(of);
      reusedIds.add(of);
    },
  };
}

/** Add `pick` unless it is missing, already shown, thumb-less or not approved. */
function tryAdd(adder, pick, label) {
  if (!pick) fallbacks.push(`${label} -> text (no entry)`);
  else if (adder.shown.has(pick.id))
    fallbacks.push(`${label} -> text (${pick.id} already shown)`);
  else if (!pick.thumb) fallbacks.push(`${label} -> text (${pick.id} has no thumb)`);
  else if (pick.status !== "approved")
    fallbacks.push(`${label} -> text (${pick.id} is ${pick.status})`);
  else adder.add(pick.id);
}

/** A service card: the target's -work; when the page shows it, -detail; the barrier never -detail. */
function serviceCard(adder, route, target) {
  const face = faceOf.get(target);
  const label = `${route} · service card ${target}`;
  if (!face || !face.work) {
    fallbacks.push(`${label} -> text (no -work entry)`);
    return;
  }
  let pick = face.work;
  if (adder.shown.has(pick.id)) {
    if (face.key === "barrier") {
      fallbacks.push(`${label} -> text (barrier never shows -detail)`);
      return;
    }
    pick = face.detail;
  }
  tryAdd(adder, pick, label);
}

if (scope === "services") {
  for (const { slug, route } of serviceSlugs) {
    const adder = routeAdder(route);
    const depth = stringArray(read(`content/services/${slug}.ts`), "relatedServices");
    for (const target of depth) serviceCard(adder, route, target);
    for (const g of guideFiles.filter((x) => x.services.includes(slug)))
      tryAdd(adder, g.lead, `${route} · guide card ${g.slug}`);
  }
}

if (scope === "guides") {
  const related = relatedGuidesMap();
  const bySlug = new Map(guideFiles.map((g) => [g.slug, g]));
  // GuideView lists g.relatedServices in declared order, then relatedGuidesOf(g) in declared order.
  for (const g of guideFiles) {
    const adder = routeAdder(g.route);
    for (const target of g.services) serviceCard(adder, g.route, target);
    for (const slug of related.get(g.slug) ?? []) {
      const other = bySlug.get(slug);
      tryAdd(adder, other?.lead, `${g.route} · guide card ${slug}`);
    }
  }
}

if (scope === "services-index") {
  const route = "/שירותים/";
  const adder = routeAdder(route);
  // ServicesGrid renders the cards in data order (lib/site-config services).
  for (const { slug } of serviceSlugs) serviceCard(adder, route, slug);
}

if (scope === "areas-index") {
  const route = "/איזורי-שירות/";
  const adder = routeAdder(route);
  const src = read("lib/site-config.ts");
  const start = src.indexOf("export const locations = [");
  const block = src.slice(start, src.indexOf("] as const;", start));
  const slugs = [...block.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
  const cityMain = new Map(
    plan.slots
      .filter((s) => /^cities-.+-main$/.test(s.id))
      .map((s) => [s.route.split("/").filter(Boolean)[1], s.id]),
  );
  for (const slug of slugs) {
    const mainId = cityMain.get(slug);
    // §6.6: Netanya's main is weak (dim garage, a stain, a daylight band): its detail instead.
    const id = slug === "נתניה" ? "cities-netanya-detail" : mainId;
    tryAdd(adder, id ? entryById.get(id) : undefined, `${route} · city card ${slug}`);
  }
}

if (scope === "blog-index") {
  const route = "/blog/";
  const adder = routeAdder(route);
  const src = read("lib/posts.ts");
  const posts = [...src.matchAll(/slug:\s*"([^"]+)"[\s\S]*?\bdate:\s*"([^"]+)"/g)].map(
    (m) => ({ slug: m[1], date: m[2] }),
  );
  // The index sorts by date, newest first; Array.sort is stable, so equal dates keep file order.
  posts.sort((a, b) => b.date.localeCompare(a.date));
  const heldByHand = new Set(
    plan.reuse.filter((r) => r.route === route && handMade(r)).map((r) => r.of),
  );
  for (const post of posts) {
    const postRoute = `/blog/${post.slug}/`;
    const main = manifest.images.find((e) =>
      e.placements.some((p) => p.route === postRoute && p.slot === "main"),
    );
    if (main && heldByHand.has(main.id)) continue; // a hand-made row already covers it
    tryAdd(adder, main, `${route} · post card ${post.slug}`);
  }
  // Every post must end up with a card picture (§6.7): report any that does not.
  for (const post of posts) {
    const postRoute = `/blog/${post.slug}/`;
    const main = manifest.images.find((e) =>
      e.placements.some((p) => p.route === postRoute && p.slot === "main"),
    );
    const covered =
      main && (heldByHand.has(main.id) || rows.some((r) => r.of === main.id));
    if (!covered) fallbacks.push(`${route} · post ${post.slug} has no card picture`);
  }
}

console.log(`scope ${scope}: dropped ${dropped} old card rows, wrote ${rows.length}`);
const byRoute = new Map();
for (const r of rows) byRoute.set(r.route, [...(byRoute.get(r.route) ?? []), r]);
for (const [route, list] of byRoute) {
  console.log(`\n${route}`);
  for (const r of list) console.log(`  ${r.slot}:${r.order}  ${r.of}`);
}
console.log(
  `\nservice-card rows: ${rows.filter((r) => r.of.startsWith("services-")).length} · guide-card rows: ${rows.filter((r) => r.of.startsWith("guides-")).length} · city-card rows: ${rows.filter((r) => r.of.startsWith("cities-")).length} · blog-card rows: ${rows.filter((r) => r.route === "/blog/").length}`,
);
console.log(`\ntext-card fallbacks (${fallbacks.length}):`);
for (const f of fallbacks) console.log(`  ${f}`);
console.log(`\nstage --only ${[...reusedIds].join(",")}`);

if (dryRun) {
  console.log("\n--dry-run: plan.json not written");
} else {
  plan.reuse = [...kept, ...rows];
  writeFileSync(PLAN, `${JSON.stringify(plan, null, 2)}\n`);
  console.log("\nplan.json written");
}
