# Roadmap (Open Ideas for Contributors)

Everything below is modular?pick any item and open a PR:

- [ ] **Notifiers (`src/notifiers/`):** Send formatted change alerts to Discord webhooks, Slack, or GitHub Issues.
- [ ] **Extractors:** Add CSS selector mode (for HTML docs/changelogs) and RSS/Atom feed parsing.
- [ ] **Readable Diffs:** Emit clean unified/line diffs instead of full `BEFORE` / `AFTER` blocks.
- [ ] **Auto-commit Action:** Have `.github/workflows/watch.yml` commit updated `state/snapshots.json` and open an issue when a watched target changes.
- [ ] **Static Archive UI:** Generate a minimal single-page timeline of recent changes for GitHub Pages.
- [ ] **Unit Tests:** Add `node:test` coverage for normalizers and hash stability using local fixtures.
