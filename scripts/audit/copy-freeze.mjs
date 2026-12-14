/**
 * copy-freeze.mjs — the mechanical copy freeze for the "Paper Gate" redesign (plan: Phase 0).
 *
 * The redesign must not change one word of site copy. This check turns that into a number: for
 * every emitted route it builds a WORD BAG — the multiset of word tokens (letters and digits in
 * any script; punctuation, symbols and whitespace are ignored) — from
 *   (a) the visible text inside <body>, minus <script> <style> <template> <noscript> <svg> and the
 *       fleet live-kit regions (the topbar, the dialogs and the homepage updates strip change by
 *       date, CLAUDE.md §14),
 *   (b) <title> and the meta description,
 *   (c) the attributes aria-label, title, placeholder and the value of input[type=submit|button],
 * and compares it with the baseline cut from the pre-redesign build. Restructuring is free (the
 * bag has no order); a word added, removed or changed is a failure.
 *
 * Alt and caption text are NOT in the bag. Instead:
 *   - every <img> under /images/ must carry an alt that is an alt string of
 *     content/images/manifest.json, and
 *   - every <figcaption> must START with a caption string of the manifest. What follows the
 *     caption (the gallery's link to the page it illustrates) is site copy and goes in the bag.
 * Reuse is allowed (the redesign shows the same 78 images in more places), so only membership is
 * checked, never counts.
 *
 * Usage:
 *   node scripts/audit/copy-freeze.mjs [--json]
 *   node scripts/audit/copy-freeze.mjs --write-baseline [--force]   re-cut the baseline from out/
 *   node scripts/audit/copy-freeze.mjs --out <dir>                  check another export (tests)
 *   node scripts/audit/copy-freeze.mjs --route <path>               one route only, e.g. "/גלריה/"
 *   node scripts/audit/copy-freeze.mjs --baseline <file>            another baseline file
 *
 * Exit code = failure count, like every check here. A deliberate copy change (owner-approved)
 * ends with `--write-baseline`, in the same commit as the change.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { OUT, ROOT, decodeEntities, outStaleness, walk } from "./lib/pages.mjs";
import { Report, finish, isMain, parseArgs } from "./lib/report.mjs";

export const BASELINE_FILE = path.join(
  ROOT,
  "scripts",
  "audit",
  "fixtures",
  "copy-freeze-baseline.json",
);
const FORMAT_VERSION = 1;

/**
 * The allow-list: expected additions per route, each with a reason. A route may carry MORE words
 * than the baseline only by what is listed here. Keep it short — every entry is a place where the
 * redesign repeats existing copy. `phrase` is read from the source, never retyped.
 */
const ALLOW = [
  {
    route: "/",
    phrase: () => leadFormHeading(),
    count: 1,
    reason:
      "the hero link that scrolls to the lead form repeats leadFormHeading once more (plan: Hero, data-cta hero-form)",
  },
];

/** `leadFormHeading` from lib/content.ts — read from the source text, not retyped here. */
function leadFormHeading() {
  const src = readFileSync(path.join(ROOT, "lib", "content.ts"), "utf8");
  const m = src.match(/export const leadFormHeading\s*=\s*"([^"]+)"/);
  if (!m) throw new Error("copy-freeze: leadFormHeading not found in lib/content.ts");
  return m[1];
}

// ── tokenising ──────────────────────────────────────────────────────────────

/** Word tokens: runs of letters, combining marks and digits (NFC). Everything else separates. */
export function words(text) {
  return text.normalize("NFC").match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

const norm = (s) => decodeEntities(s).normalize("NFC").replace(/\s+/g, " ").trim();

/**
 * The fleet live-kit regions, exactly as lib/live/render.mjs prints them. They change by date
 * (and by the owner's registers), not by the redesign. links.mjs strips the first two the same way.
 */
const stripLive = (html) =>
  html
    .replace(/<div class="live-topbar"[\s\S]*?<\/div><\/div>/g, " ")
    .replace(/<div class="live-dialogs"[\s\S]*?<\/dialog><\/div>/g, " ")
    .replace(/<section class="live-updates"[\s\S]*?<\/section>/g, " ");

// ── manifest strings ────────────────────────────────────────────────────────

function manifestStrings() {
  const m = JSON.parse(
    readFileSync(path.join(ROOT, "content", "images", "manifest.json"), "utf8"),
  );
  const alts = new Set();
  const captions = new Set();
  for (const e of m.images ?? []) {
    if (typeof e.alt === "string" && e.alt.trim()) alts.add(norm(e.alt));
    if (typeof e.caption === "string" && e.caption.trim()) captions.add(norm(e.caption));
  }
  // longest first, so a caption that is a prefix of another never shadows it
  return { alts, captions: [...captions].sort((a, b) => b.length - a.length) };
}

// ── one page → its bag ──────────────────────────────────────────────────────

const countInto = (bag, list) => {
  for (const w of list) bag[w] = (bag[w] ?? 0) + 1;
};

/**
 * @returns {{ bag: Record<string, number>, problems: string[], imgs: number, figcaptions: number }}
 */
export function pageBag(rawHtml, manifest) {
  const html = stripLive(rawHtml);
  const bag = {};
  const problems = [];

  // (b) head: title + meta description
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  if (title) countInto(bag, words(norm(title)));
  const desc = html.match(/<meta\b[^>]*\bname="description"[^>]*>/i)?.[0];
  const descContent = desc?.match(/\bcontent="([^"]*)"/)?.[1];
  if (descContent) countInto(bag, words(norm(descContent)));

  // (a) body, minus the non-visible containers
  let body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
  for (const tag of ["script", "style", "template", "noscript", "svg"])
    body = body.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, "gi"), " ");

  // (c) attributes, and the <img> alt rule
  let imgs = 0;
  for (const m of body.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
    const tag = m[1].toLowerCase();
    const attrs = {};
    for (const a of m[2].matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) attrs[a[1]] = a[2];
    for (const k of ["aria-label", "title", "placeholder"])
      if (attrs[k]) countInto(bag, words(norm(attrs[k])));
    if (tag === "input" && /^(submit|button)$/i.test(attrs.type ?? "") && attrs.value)
      countInto(bag, words(norm(attrs.value)));
    if (tag === "img") {
      const alt = norm(attrs.alt ?? "");
      if ((attrs.src ?? "").startsWith("/images/")) {
        imgs++;
        if (!manifest.alts.has(alt))
          problems.push(
            `img ${attrs.src} alt is not a manifest alt: "${alt.slice(0, 70)}"`,
          );
      } else if (alt) countInto(bag, words(alt)); // any other image's alt is site copy
    }
  }

  // <figcaption>: must open with a manifest caption; the rest is copy and joins the bag
  let figcaptions = 0;
  body = body.replace(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi, (_, inner) => {
    figcaptions++;
    const text = norm(inner.replace(/<[^>]+>/g, " "));
    const cap = manifest.captions.find((c) => text.startsWith(c));
    if (!cap)
      problems.push(`figcaption is not a manifest caption: "${text.slice(0, 70)}"`);
    countInto(bag, words(cap ? text.slice(cap.length) : text));
    return " ";
  });

  // The footer copyright year is the build year (Footer.tsx), so it is not copy; drop it or the
  // baseline would break every January.
  const text = norm(body.replace(/<[^>]+>/g, " ")).replace(/©\s*\d{4}/g, "©");
  countInto(bag, words(text));
  return { bag, problems, imgs, figcaptions };
}

// ── export tree → routes ────────────────────────────────────────────────────

/** Every <dir>/**\/index.html as { "/route/": html }, routes NFC-normalised, sorted. */
export function readRoutes(outDir) {
  const routes = {};
  for (const file of walk(outDir, (f) => path.basename(f) === "index.html")) {
    const rel = path.relative(outDir, path.dirname(file)).replace(/\\/g, "/");
    const route = (rel === "" ? "/" : `/${rel}/`).normalize("NFC");
    routes[route] = readFileSync(file, "utf8");
  }
  return Object.fromEntries(Object.entries(routes).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function bagsFor(outDir, only) {
  const manifest = manifestStrings();
  const out = {};
  const stats = { imgs: 0, figcaptions: 0 };
  const problems = [];
  for (const [route, html] of Object.entries(readRoutes(outDir))) {
    if (only && route !== only) continue;
    const p = pageBag(html, manifest);
    out[route] = p.bag;
    stats.imgs += p.imgs;
    stats.figcaptions += p.figcaptions;
    for (const m of p.problems) problems.push(`${route} — ${m}`);
  }
  return { bags: out, stats, problems };
}

// ── baseline file: one line per route, "word word*3 …" ──────────────────────

const encodeBag = (bag) =>
  Object.keys(bag)
    .sort()
    .map((w) => (bag[w] > 1 ? `${w}*${bag[w]}` : w))
    .join(" ");

const decodeBag = (s) => {
  const bag = {};
  for (const t of s ? s.split(" ") : []) {
    const i = t.lastIndexOf("*");
    if (i > 0) bag[t.slice(0, i)] = Number(t.slice(i + 1));
    else bag[t] = 1;
  }
  return bag;
};

function gitHead() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: ROOT,
      encoding: "utf8",
    }).trim();
  } catch {
    return null;
  }
}

export function writeBaseline(outDir, file = BASELINE_FILE, builtAt = null) {
  const { bags, stats, problems } = bagsFor(outDir);
  const routes = Object.keys(bags);
  const meta = {
    format: FORMAT_VERSION,
    note: "Word bags of the pre-redesign build; written by scripts/audit/copy-freeze.mjs --write-baseline. Words, not order.",
    gitHead: gitHead(),
    cutAt: new Date().toISOString().slice(0, 10),
    outBuiltAt: builtAt,
    routes: routes.length,
  };
  const lines = routes.map(
    (r) => `${JSON.stringify(r)}:${JSON.stringify(encodeBag(bags[r]))}`,
  );
  const text = `{\n"meta":${JSON.stringify(meta)},\n"routes":{\n${lines.join(",\n")}\n}\n}\n`;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text, "utf8");
  return { meta, routes: routes.length, bytes: Buffer.byteLength(text), stats, problems };
}

function readBaseline(file) {
  const j = JSON.parse(readFileSync(file, "utf8"));
  if (j.meta?.format !== FORMAT_VERSION)
    throw new Error(`baseline format ${j.meta?.format}, expected ${FORMAT_VERSION}`);
  const bags = {};
  for (const [r, s] of Object.entries(j.routes)) bags[r.normalize("NFC")] = decodeBag(s);
  return { meta: j.meta, bags };
}

// ── the check ───────────────────────────────────────────────────────────────

const fmtWords = (diff, max = 14) => {
  const items = Object.entries(diff).sort(([a], [b]) => (a < b ? -1 : 1));
  const shown = items.slice(0, max).map(([w, n]) => (n > 1 ? `${w}×${n}` : w));
  return (
    shown.join(", ") + (items.length > max ? ` … (+${items.length - max} more)` : "")
  );
};

/** Expected additions for a route: { token: allowedExtraOccurrences }. */
function allowedFor(route) {
  const allowed = {};
  const reasons = [];
  for (const a of ALLOW.filter((x) => x.route === route)) {
    for (const w of words(a.phrase())) allowed[w] = (allowed[w] ?? 0) + a.count;
    reasons.push(a.reason);
  }
  return { allowed, reasons };
}

/**
 * @param {{ out?: string, route?: string, baseline?: string }} [opts]
 */
export function run(opts = {}) {
  const outDir = opts.out ? path.resolve(opts.out) : OUT;
  const file = opts.baseline ? path.resolve(opts.baseline) : BASELINE_FILE;
  const only = opts.route ? opts.route.normalize("NFC") : null;
  const r = new Report(
    "copy-freeze",
    "Per route, the multiset of words (body text, title, meta description, aria-label/title/placeholder/button values) equals the pre-redesign baseline; every rendered alt and caption is a manifest string (plan: Phase 0).",
  );

  if (!existsSync(file)) {
    r.fail(
      `baseline missing: ${path.relative(ROOT, file)}`,
      "Cut it from a pre-redesign build: node scripts/audit/copy-freeze.mjs --write-baseline",
    );
    return r;
  }
  if (!existsSync(outDir)) {
    r.fail(`export directory missing: ${outDir}`);
    return r;
  }

  const base = readBaseline(file);
  const cur = bagsFor(outDir, only);
  const baseRoutes = Object.keys(base.bags).filter((x) => !only || x === only);
  const curRoutes = Object.keys(cur.bags);

  // routes added / removed
  const removed = baseRoutes.filter((x) => !(x in cur.bags));
  const added = curRoutes.filter((x) => !(x in base.bags));
  if (removed.length)
    r.fail(
      `${removed.length} route(s) in the baseline are gone from the export`,
      removed.join("\n"),
    );
  if (added.length)
    r.fail(
      `${added.length} route(s) in the export are not in the baseline`,
      added.join("\n"),
    );

  // word diffs per route
  let routesChanged = 0;
  let wordsAdded = 0;
  let wordsRemoved = 0;
  let allowedUsed = 0;
  for (const route of baseRoutes) {
    if (!(route in cur.bags)) continue;
    const b = base.bags[route];
    const c = cur.bags[route];
    const plus = {};
    const minus = {};
    for (const w of new Set([...Object.keys(b), ...Object.keys(c)])) {
      const d = (c[w] ?? 0) - (b[w] ?? 0);
      if (d > 0) plus[w] = d;
      else if (d < 0) minus[w] = -d;
    }
    // the allow-list forgives additions up to its counts, never removals
    const { allowed, reasons } = allowedFor(route);
    for (const w of Object.keys(plus)) {
      const forgiven = Math.min(plus[w], allowed[w] ?? 0);
      if (forgiven) {
        allowedUsed += forgiven;
        plus[w] -= forgiven;
        if (plus[w] === 0) delete plus[w];
      }
    }
    const nPlus = Object.values(plus).reduce((a, n) => a + n, 0);
    const nMinus = Object.values(minus).reduce((a, n) => a + n, 0);
    if (!nPlus && !nMinus) continue;
    routesChanged++;
    wordsAdded += nPlus;
    wordsRemoved += nMinus;
    r.fail(
      `${route} — ${nPlus} word(s) added, ${nMinus} removed`,
      [
        nPlus ? `added:   ${fmtWords(plus)}` : null,
        nMinus ? `removed: ${fmtWords(minus)}` : null,
        reasons.length ? `(allow-list for this route: ${reasons.join("; ")})` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  // alt / caption membership
  if (cur.problems.length)
    r.fail(
      `${cur.problems.length} rendered alt/caption string(s) are not manifest strings`,
      cur.problems.slice(0, 20).join("\n") +
        (cur.problems.length > 20 ? `\n… (${cur.problems.length})` : ""),
    );

  r.note(
    `baseline cut ${base.meta.cutAt} at ${base.meta.gitHead ?? "?"} from an export built ${base.meta.outBuiltAt ?? "?"}; ${base.meta.routes} routes`,
  );
  if (allowedUsed) r.note(`allow-list absorbed ${allowedUsed} expected added word(s)`);
  if (only) r.note(`scoped to ${only} — route add/remove checks cover that route only`);
  r.metric("routes", curRoutes.length);
  r.metric("routesChanged", routesChanged);
  r.metric("wordsAdded", wordsAdded);
  r.metric("wordsRemoved", wordsRemoved);
  r.metric("routesAdded", added.length);
  r.metric("routesRemoved", removed.length);
  r.metric("altsRendered", cur.stats.imgs);
  r.metric("captionsRendered", cur.stats.figcaptions);
  r.metric("nonManifestAltsOrCaptions", cur.problems.length);
  return r;
}

// ── CLI ─────────────────────────────────────────────────────────────────────

/** `--name value` or `--name=value` from raw argv (parseArgs only knows the `=` form). */
function argValue(argv, name) {
  const i = argv.indexOf(`--${name}`);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--")) return argv[i + 1];
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : undefined;
}

if (isMain(import.meta.url)) {
  const argv = process.argv.slice(2);
  const args = parseArgs(argv);
  const outDir = argValue(argv, "out");
  if (args.flags["write-baseline"]) {
    const s = outStaleness();
    if (!outDir && (s.missing || s.stale) && !args.flags.force) {
      process.stderr.write(
        s.missing
          ? "out/ is missing — build first, or pass --force with --out <dir>.\n"
          : `out/ is stale (${s.newest} is newer than out/index.html) — rebuild, or pass --force when only docs/.claude changed.\n`,
      );
      process.exitCode = 1;
    } else {
      const res = writeBaseline(
        outDir ? path.resolve(outDir) : OUT,
        argValue(argv, "baseline")
          ? path.resolve(argValue(argv, "baseline"))
          : BASELINE_FILE,
        outDir ? null : (s.builtAt ?? null),
      );
      process.stdout.write(
        `copy-freeze baseline written: ${res.routes} routes, ${res.bytes} bytes, head ${res.meta.gitHead}, ${res.stats.imgs} img alts and ${res.stats.figcaptions} captions seen, ${res.problems.length} non-manifest\n`,
      );
      if (res.problems.length) process.stdout.write(res.problems.join("\n") + "\n");
    }
  } else {
    finish(
      run({
        out: outDir,
        route: argValue(argv, "route"),
        baseline: argValue(argv, "baseline"),
      }),
      args,
    );
  }
}
