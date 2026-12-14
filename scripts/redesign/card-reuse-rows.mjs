/**
 * card-reuse-rows.mjs — the one-shot generator of the card reuse rows (design-system §7.3, §7.5, §7.6).
 *
 * A card that links to another page shows a picture only where content/images/plan.json carries a
 * `generated` reuse row on the route that renders the card; `cardImageFor()` reads it back by the
 * entry's own page. This script writes those rows for one scope at a time, from the same data the
 * page renders its cards from, so the rows and the page cannot drift:
 *
 *   --scope services   the related-service and related-guide cards of the 7 service pages
 *   (guide pages, /שירותים/, /איזורי-שירות/, /blog/ come with Phase 4 — a placement a page does not
 *    render fails the gate, so they are refused here until their template renders them)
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
 * Usage: node scripts/redesign/card-reuse-rows.mjs --scope services [--dry-run]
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

if (scope !== "services") {
  console.error(
    scope
      ? `scope "${scope}" is not built yet: guide pages, /שירותים/, /איזורי-שירות/ and /blog/ come in Phase 4.`
      : "usage: node scripts/redesign/card-reuse-rows.mjs --scope services [--dry-run]",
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

/** The entry ids a route shows besides its own card rows: plan slots, plan reuse, manifest. */
function shownOn(route) {
  const ids = new Set();
  for (const s of plan.slots) if (s.route === route) ids.add(s.id);
  for (const r of plan.reuse)
    if (r.route === route && r.slot !== "generated") ids.add(r.of);
  for (const e of manifest.images)
    for (const p of e.placements)
      if (p.route === route && p.slot !== "generated") ids.add(e.id);
  return ids;
}
/** Every order already taken on a route, by any plan row except the card rows being rebuilt. */
function usedOrders(route, keptReuse) {
  const orders = [];
  for (const s of plan.slots) if (s.route === route) orders.push(s.order);
  for (const r of keptReuse) if (r.route === route) orders.push(r.order);
  return orders;
}

const scopeRoutes = new Set(serviceSlugs.map((s) => s.route));
const kept = plan.reuse.filter(
  (r) => !(scopeRoutes.has(r.route) && r.slot === "generated"),
);
const dropped = plan.reuse.length - kept.length;

const rows = [];
const fallbacks = [];
const reusedIds = new Set();

for (const { slug, route } of serviceSlugs) {
  const shown = shownOn(route);
  let order = Math.max(0, ...usedOrders(route, kept)) + 1;
  const depth = stringArray(read(`content/services/${slug}.ts`), "relatedServices");
  const guides = guideFiles.filter((g) => g.services.includes(slug));

  function add(of) {
    rows.push({
      route,
      slot: "generated",
      order: order++,
      of,
      priority: false,
      caption: false,
    });
    shown.add(of);
    reusedIds.add(of);
  }

  for (const target of depth) {
    const face = faceOf.get(target);
    const label = `${route} · service card ${target}`;
    if (!face || !face.work) {
      fallbacks.push(`${label} -> text (no -work entry)`);
      continue;
    }
    let pick = face.work;
    if (shown.has(pick.id)) {
      // The page already shows this entry: the rule says -detail, and the barrier never does.
      if (face.key === "barrier") {
        fallbacks.push(`${label} -> text (barrier never shows -detail)`);
        continue;
      }
      pick = face.detail;
    }
    if (!pick) {
      fallbacks.push(`${label} -> text (no entry)`);
    } else if (shown.has(pick.id)) {
      fallbacks.push(`${label} -> text (${pick.id} already shown)`);
    } else if (!pick.thumb) {
      fallbacks.push(`${label} -> text (${pick.id} has no thumb)`);
    } else if (pick.status !== "approved") {
      fallbacks.push(`${label} -> text (${pick.id} is ${pick.status})`);
    } else {
      add(pick.id);
    }
  }

  for (const g of guides) {
    const label = `${route} · guide card ${g.slug}`;
    const lead = g.lead;
    if (!lead) fallbacks.push(`${label} -> text (no lead entry)`);
    else if (shown.has(lead.id))
      fallbacks.push(`${label} -> text (${lead.id} already shown)`);
    else if (!lead.thumb) fallbacks.push(`${label} -> text (${lead.id} has no thumb)`);
    else if (lead.status !== "approved")
      fallbacks.push(`${label} -> text (${lead.id} is ${lead.status})`);
    else add(lead.id);
  }
}

console.log(`scope services: dropped ${dropped} old card rows, wrote ${rows.length}`);
const byRoute = new Map();
for (const r of rows) byRoute.set(r.route, [...(byRoute.get(r.route) ?? []), r]);
for (const [route, list] of byRoute) {
  console.log(`\n${route}`);
  for (const r of list) console.log(`  generated:${r.order}  ${r.of}`);
}
console.log(
  `\nservice-card rows: ${rows.filter((r) => r.of.startsWith("services-")).length} · guide-card rows: ${rows.filter((r) => r.of.startsWith("guides-")).length}`,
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
