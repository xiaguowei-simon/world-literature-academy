---
name: verify
description: Start local Vite preview and verify World Literature Academy entry flow, anti-spoiler guards, and empty/error states.
---

# Verify World Literature Academy

1. Run `bash scripts/check.sh` and ensure exit code `0`.
2. Start local preview: `npm run preview -- --port 4173`.
3. Verify the real rendered UI in a browser:
   - Home page loads 52 classics, zero console errors, anti-spoiler shield defaults to ON (`防剧透开`).
   - Open a classic (e.g. `包法利夫人` or `远大前程`): verify default `尚未开始阅读` locks chapter analyses, character fates, and hidden relationships; switch to `正在阅读` and adjust chapter slider to confirm progressive unlock; switch to `已经读完` to unlock character fates.
   - Verify global search shields locked spoiler terms while unread and surfaces them once finished.
   - Verify invalid route / empty filter state (e.g. `#/book/non-existent` or unmatched filter query) renders a clean fallback UI without crashing.
