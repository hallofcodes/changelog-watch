# changelog-watch

> **Status: Early draft / org seed.** Built for `hallofcodes` members to iterate on together?PRs, refactors, and new adapters are welcome.

A lightweight, zero-dependency watcher that tracks public API docs, SDK releases, and status pages, hashes normalized snapshots, and reports what changed.

## Quick start

Requires Node.js 20+ (no `npm install` needed):

```bash
npm run check        # fetches watches.json and updates state/snapshots.json
npm run check:dry    # prints status without writing snapshots
```

## How it works

1. Targets live in `watches.json` (`json-fields`, `json-first`, or plain HTML/text normalization).
2. `src/check.mjs` fetches each URL, extracts only the stable fields you care about, and hashes the output.
3. `.github/workflows/watch.yml` runs the check daily (or manually via Actions).

## Jump in

See `ROADMAP.md` for open modular tasks (webhook notifiers, CSS selector extraction, Markdown diffs, static archive page) and `CONTRIBUTING.md` to grab a piece.
