import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const WATCHES_PATH = path.resolve("watches.json");
const SNAPSHOTS_PATH = path.resolve("state/snapshots.json");
const DRY_RUN = process.argv.includes("--dry-run");

function getPath(obj, dotPath) {
  return dotPath.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function normalize(rawText, watch) {
  if (watch.mode === "json-fields" || watch.mode === "json-first") {
    const parsed = JSON.parse(rawText);
    const target = watch.mode === "json-first" && Array.isArray(parsed) ? parsed[0] : parsed;
    const picked = {};
    for (const f of watch.fields ?? []) picked[f] = getPath(target, f) ?? null;
    return JSON.stringify(picked, null, 2);
  }
  // Default: strip HTML tags and collapse whitespace
  return rawText.replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}

async function run() {
  const watches = JSON.parse(fs.readFileSync(WATCHES_PATH, "utf8"));
  const prev = fs.existsSync(SNAPSHOTS_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOTS_PATH, "utf8"))
    : {};
  const next = { ...prev };
  const changes = [];

  for (const w of watches) {
    try {
      const res = await fetch(w.url, {
        headers: { "User-Agent": "hallofcodes-changelog-watch/0.1" },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const content = normalize(await res.text(), w);
      const hash = sha256(content);
      const old = prev[w.id];

      if (!old) {
        console.log(`[NEW]       ${w.id} (${hash})`);
      } else if (old.hash !== hash) {
        console.log(`[CHANGED]   ${w.id} (${old.hash} -> ${hash})`);
        changes.push({ id: w.id, name: w.name, url: w.url, before: old.content, after: content });
      } else {
        console.log(`[UNCHANGED] ${w.id} (${hash})`);
      }

      next[w.id] = {
        name: w.name,
        url: w.url,
        hash,
        content,
        checkedAt: new Date().toISOString(),
      };
    } catch (err) {
      console.error(`[ERROR]     ${w.id}: ${err.message}`);
    }
  }

  if (!DRY_RUN) {
    fs.mkdirSync(path.dirname(SNAPSHOTS_PATH), { recursive: true });
    fs.writeFileSync(SNAPSHOTS_PATH, JSON.stringify(next, null, 2) + "\n", "utf8");
  }

  if (changes.length > 0) {
    console.log(`\nDetected ${changes.length} change(s):`);
    for (const c of changes) {
      console.log(`\n--- ${c.name} (${c.url}) ---\nBEFORE:\n${c.before}\nAFTER:\n${c.after}`);
    }
  }
}

run();
