/**
 * shots.mjs — zero-dependency screenshots and lab LCP/CLS of the built site, over the Chrome DevTools
 * Protocol. Output goes OUTSIDE the repo (default: <os.tmpdir()>/dangates-shots/<label>).
 *
 * Why it exists: plain `msedge --headless --window-size=390,844 --screenshot` clamps the window to
 * ~500px, so earlier "phone" shots were false. This drives the installed Edge/Chrome with a real
 * Emulation.setDeviceMetricsOverride per width instead — a true 390px layout.
 *
 * Usage:
 *   node scripts/audit/shots.mjs [--routes "/,/services/<slug>/"] [--widths 390,768,1024,1440]
 *        [--full] [--lcp] [--runs 3] [--label name] [--out-dir dir] [--base-url http://host:port]
 *
 *   (default)  first-screen PNG per route x width
 *   --full     also a full-page PNG (the page is scrolled once first so lazy images and Reveal
 *              animations have fired)
 *   --lcp      lab LCP + CLS like a Lighthouse mobile run: 412x823 @1.75, CPU x4, 150 ms / 1.6 Mbps
 *              down / 750 kbps up, cache off, LCP read 3 s after load; median of --runs (default 3).
 *              With --lcp the screenshots are skipped unless --full or --widths is also given.
 *
 * A full page taller than 7600 device px is written as <slug>-<w>-full-1.png, -2, ... (one capture
 * taller than ~8000 device px wedges Edge). On Git Bash set MSYS_NO_PATHCONV=1 so a route such as
 * "/" is not rewritten to a Windows path.
 *
 * No --base-url: spawns `node scripts/serve-out.mjs out <free port>` and kills it at the end. The
 * browser it launches is always killed and its temp profile removed, even on error.
 * Prints a JSON summary on stdout; exit 1 on failure. Viewport heights: 844 below 768, 1024 at 768,
 * 900 from 1024 up; DPR 2 at 390, 1 elsewhere; mobile + touch emulation below 768.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BROWSERS = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
];
const DEFAULT_ROUTES = [
  "/",
  "/services/שערים-נגררים/",
  "/locations/תל-אביב/",
  "/מדריכים/שער-חשמלי-לא-נסגר/",
  "/שירותים/",
  "/איזורי-שירות/",
  "/גלריה/",
  "/צור-קשר/",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseArgs(argv) {
  const o = {
    widths: [390, 768, 1024, 1440],
    runs: 3,
    label: "run",
    full: false,
    lcp: false,
  };
  let widthsGiven = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === "--full") o.full = true;
    else if (a === "--lcp") o.lcp = true;
    else if (a === "--routes")
      o.routes = next()
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    else if (a === "--widths") {
      o.widths = next().split(",").map(Number).filter(Boolean);
      widthsGiven = true;
    } else if (a === "--runs") o.runs = Math.max(1, Number(next()) || 3);
    else if (a === "--label") o.label = next();
    else if (a === "--out-dir") o.outDir = next();
    else if (a === "--base-url") o.baseUrl = next().replace(/\/+$/, "");
    else throw new Error(`unknown argument ${a}`);
  }
  o.routes ??= DEFAULT_ROUTES;
  o.routes = o.routes.map((r) => (r.startsWith("/") ? r : `/${r}`));
  o.outDir ??= path.join(os.tmpdir(), "dangates-shots", o.label);
  o.doShots = !o.lcp || o.full || widthsGiven;
  return o;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

/** Percent-encode each path segment (Hebrew included); keep slashes. */
const encodePath = (p) =>
  p
    .split("/")
    .map((s) => encodeURIComponent(s))
    .join("/");

function killTree(child) {
  if (!child || child.exitCode !== null || !child.pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try {
      child.kill("SIGKILL");
    } catch {
      /* already gone */
    }
  }
}

/** Minimal CDP client over the global WebSocket. */
class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Set();
    this.opened = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", () => reject(new Error("websocket error")), {
        once: true,
      });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(typeof ev.data === "string" ? ev.data : String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject, method } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${method}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const l of this.listeners) l(msg);
      }
    });
  }
  send(method, params = {}, ms = 60000) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`timeout (${ms} ms) waiting for ${method}`));
      }, ms);
      this.pending.set(id, {
        resolve: (v) => (clearTimeout(t), resolve(v)),
        reject: (e) => (clearTimeout(t), reject(e)),
        method,
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  /** Resolves on the first event named `method`, or rejects after `ms`. */
  once(method, ms = 45000) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        this.listeners.delete(l);
        reject(new Error(`timeout waiting for ${method}`));
      }, ms);
      const l = (msg) => {
        if (msg.method === method) {
          clearTimeout(t);
          this.listeners.delete(l);
          resolve(msg.params);
        }
      };
      this.listeners.add(l);
    });
  }
  close() {
    try {
      this.ws.close();
    } catch {
      /* ignore */
    }
  }
}

async function waitFor(fn, what, ms = 20000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
    } catch (e) {
      last = e;
    }
    await sleep(150);
  }
  throw new Error(`timeout waiting for ${what}${last ? `: ${last.message}` : ""}`);
}

const viewportFor = (width) => ({
  width,
  height: width < 768 ? 844 : width === 768 ? 1024 : 900,
  deviceScaleFactor: width === 390 ? 2 : 1,
  mobile: width < 768,
});

async function emulate(cdp, vp) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    ...vp,
    screenWidth: vp.width,
    screenHeight: vp.height,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: vp.mobile,
    maxTouchPoints: vp.mobile ? 5 : 1,
  });
}

async function evaluate(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (r.exceptionDetails)
    throw new Error(
      `evaluate: ${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description ?? ""}`,
    );
  return r.result.value;
}

async function navigate(cdp, url) {
  const loaded = cdp.once("Page.loadEventFired");
  const nav = await cdp.send("Page.navigate", { url });
  if (nav.errorText) throw new Error(`navigate ${url}: ${nav.errorText}`);
  await loaded;
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

async function shoot(cdp, base, route, width, full, outDir, files, notes) {
  const vp = viewportFor(width);
  await emulate(cdp, vp);
  await navigate(cdp, base + encodePath(route));
  await evaluate(cdp, "document.fonts.ready.then(() => true)");
  await sleep(500);
  const slug = route.replace(/^\/|\/$/g, "").replace(/\//g, "_") || "home";
  const overflow = await evaluate(
    cdp,
    "({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })",
  );
  if (overflow.scrollWidth > overflow.innerWidth) {
    notes.push(
      `horizontal overflow: ${route} @${width}: scrollWidth ${overflow.scrollWidth} > ${overflow.innerWidth}`,
    );
  }
  const first = path.join(outDir, `${slug}-${width}.png`);
  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(first, Buffer.from(shot.data, "base64"));
  files.push(first);
  if (!full) return;
  // Scroll through once so lazy images and Reveal animations fire, then back to the top.
  await evaluate(
    cdp,
    `(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += ${vp.height - 100}) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 400)); return true; })()`,
  );
  const lm = await cdp.send("Page.getLayoutMetrics");
  const cs = lm.cssContentSize ?? lm.contentSize;
  const height = Math.min(Math.ceil(cs.height), 30000);
  if (Math.ceil(cs.height) > height)
    notes.push(
      `full page ${route} @${width} clipped to ${height}px (was ${Math.ceil(cs.height)})`,
    );
  // Edge wedges (and the tab never recovers) when one capture is much taller than ~8000 device
  // px, so a tall page is captured in parts of at most 7600 device px each: <slug>-<w>-full-1.png ...
  // A page that fits in one part keeps the plain <slug>-<w>-full.png name.
  const maxPart = Math.floor(7600 / vp.deviceScaleFactor);
  const parts = Math.ceil(height / maxPart);
  for (let i = 0; i < parts; i++) {
    const y = i * maxPart;
    const shot = await cdp.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y, width: vp.width, height: Math.min(maxPart, height - y), scale: 1 },
    });
    const fp = path.join(
      outDir,
      `${slug}-${width}-full${parts > 1 ? `-${i + 1}` : ""}.png`,
    );
    writeFileSync(fp, Buffer.from(shot.data, "base64"));
    files.push(fp);
  }
  if (parts > 1)
    notes.push(
      `full page ${route} @${width} (${height} css px) split into ${parts} parts`,
    );
}

const OBSERVER = `
(() => {
  window.__lcp = null; window.__cls = 0;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        const el = e.element;
        window.__lcp = {
          time: e.startTime,
          size: e.size,
          tag: el ? el.tagName.toLowerCase() : null,
          id: el ? el.id || null : null,
          cls: el ? (typeof el.className === 'string' ? el.className.slice(0, 80) : null) : null,
          src: el && (el.currentSrc || el.src) ? (el.currentSrc || el.src) : (e.url || null),
          text: el && !(el.currentSrc || el.src) ? (el.textContent || '').trim().slice(0, 60) : null,
        };
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (err) { window.__lcpError = String(err); }
})();`;

async function lcpRuns(cdp, base, route, runs) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 412,
    height: 823,
    deviceScaleFactor: 1.75,
    mobile: true,
    screenWidth: 412,
    screenHeight: 823,
  });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  const { identifier } = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: OBSERVER,
  });
  const samples = [];
  try {
    for (let i = 0; i < runs; i++) {
      await cdp.send("Network.clearBrowserCache");
      await navigate(cdp, "about:blank");
      await navigate(cdp, base + encodePath(route));
      await sleep(3000);
      const r = await evaluate(
        cdp,
        "({ lcp: window.__lcp, cls: window.__cls, err: window.__lcpError || null })",
      );
      if (!r.lcp)
        throw new Error(`no LCP entry for ${route} (${r.err ?? "observer saw none"})`);
      samples.push({
        lcpMs: Math.round(r.lcp.time),
        cls: Number(r.cls.toFixed(4)),
        element: r.lcp,
      });
    }
  } finally {
    await cdp
      .send("Page.removeScriptToEvaluateOnNewDocument", { identifier })
      .catch(() => {});
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }).catch(() => {});
    await cdp
      .send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1,
      })
      .catch(() => {});
  }
  const mid = [...samples].sort((a, b) => a.lcpMs - b.lcpMs)[samples.length >> 1];
  const el = mid.element;
  const describe = el.src
    ? `${el.tag}${el.id ? `#${el.id}` : ""} src=${el.src}`
    : `${el.tag}${el.id ? `#${el.id}` : ""}${el.cls ? `.${el.cls.split(/\s+/)[0]}` : ""} text="${el.text ?? ""}"`;
  return {
    route,
    runs: samples.length,
    lcpMsMedian: Math.round(median(samples.map((s) => s.lcpMs))),
    lcpMsAll: samples.map((s) => s.lcpMs),
    clsMedian: Number(median(samples.map((s) => s.cls)).toFixed(4)),
    clsAll: samples.map((s) => s.cls),
    lcpElement: describe,
    lcpElementRaw: el,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  mkdirSync(opts.outDir, { recursive: true });
  const browserPath = BROWSERS.find((p) => existsSync(p));
  if (!browserPath) throw new Error("no Edge or Chrome found");

  let server = null;
  let browser = null;
  let profile = null;
  let cdp = null;
  const files = [];
  const notes = [];
  const lcp = [];
  try {
    let base = opts.baseUrl;
    if (!base) {
      const port = await freePort();
      server = spawn(
        process.execPath,
        [path.join(REPO, "scripts", "serve-out.mjs"), "out", String(port)],
        {
          cwd: REPO,
          stdio: ["ignore", "ignore", "pipe"],
        },
      );
      let serr = "";
      server.stderr.on("data", (d) => (serr += d));
      base = `http://127.0.0.1:${port}`;
      await waitFor(async () => {
        if (server.exitCode !== null) throw new Error(`serve-out exited: ${serr.trim()}`);
        return (await fetch(`${base}/`)).ok;
      }, "serve-out");
    }

    const dbgPort = await freePort();
    profile = mkdtempSync(path.join(os.tmpdir(), "dangates-shots-profile-"));
    browser = spawn(
      browserPath,
      [
        "--headless=new",
        `--remote-debugging-port=${dbgPort}`,
        `--user-data-dir=${profile}`,
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-gpu",
        "--hide-scrollbars",
        "--disable-extensions",
        "about:blank",
      ],
      { stdio: "ignore" },
    );
    await waitFor(
      async () => (await fetch(`http://127.0.0.1:${dbgPort}/json/version`)).ok,
      "browser debug port",
    );
    let target = await fetch(`http://127.0.0.1:${dbgPort}/json/new?about:blank`, {
      method: "PUT",
    }).then((r) => r.json());
    cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.opened;
    await cdp.send("Page.enable");
    await cdp.send("Network.enable");
    await cdp.send("Runtime.enable");

    if (opts.doShots) {
      for (const route of opts.routes) {
        for (const width of opts.widths) {
          await shoot(cdp, base, route, width, opts.full, opts.outDir, files, notes);
        }
      }
    }
    if (opts.lcp) {
      for (const route of opts.routes)
        lcp.push(await lcpRuns(cdp, base, route, opts.runs));
    }

    const summary = {
      label: opts.label,
      outDir: opts.outDir,
      browser: path.basename(browserPath),
      base,
      files,
      lcp,
      notes,
    };
    writeFileSync(
      path.join(opts.outDir, "summary.json"),
      JSON.stringify(summary, null, 2),
    );
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    cdp?.close();
    killTree(browser);
    killTree(server);
    if (profile) {
      await sleep(500);
      try {
        rmSync(profile, {
          recursive: true,
          force: true,
          maxRetries: 10,
          retryDelay: 300,
        });
      } catch {
        /* temp profile; the OS cleans it eventually */
      }
    }
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(`shots: ${err.message}`);
    process.exit(1);
  },
);
