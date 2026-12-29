# World Literature Academy — Engineering Constraints

## Single Verification Command
Run `bash scripts/check.sh` before every commit or delivery. It executes TypeScript checking, Vitest unit tests (catalog integrity + anti-spoiler invariants), production PWA build (`VITE_BASE_PATH=./`), JSON validation, and acceptance smoke tests.

## Non-Obvious Invariants
- **Strict Anti-Spoiler Default**: `strictSpoilerGuard` defaults to `true`. Book covers, pitches, reading guides, timeline entries, and global search results for unread/early-reading works must never expose endings, character fates, or locked chapters.
- **Copyright Compliance**: Never include full copyrighted texts or copy modern copyrighted translations. Works marked `in-copyright` must set `isPublicDomainQuote: false` on passages and use original analytical paraphrases.
- **GitHub Pages Subpath & Offline PWA**: Keep `base: process.env.VITE_BASE_PATH || './'`, `HashRouter`, and relative asset URLs (`./`) so the app runs cleanly under `https://xiaguowei-simon.github.io/world-literature-academy/` and offline via Workbox.
- **Local-First Persistence**: All user reading progress, favorites, notes, and diary entries live strictly in `localStorage` (`wla_reader_state_v1`) with JSON export/import backup.
