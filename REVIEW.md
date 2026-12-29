# Code Review Checklist

## Fatal Failure Criteria (Block Merge)
1. **Spoiler Leakage**: Any change that exposes locked chapter summaries, character fates, late relationships, or locked search snippets when `strictSpoilerGuard === true` and `status !== 'finished'`.
2. **Copyright Violation**: Copying modern copyrighted translations or embedding full copyrighted works.
3. **Subpath Breakage**: Introducing root-absolute asset paths (`/icons/...`, `/assets/...`) or `BrowserRouter` that breaks GitHub Pages subpath hosting.
4. **Catalog Stub Regression**: Any work missing required 13 study modules, invalid `authorId`/`movementId`/`eraId`, or broken relationship `fromId`/`toId`.

## Review Rules
- Cite concrete `file:line` evidence for every reported issue.
- Skip style checks already enforced by `bash scripts/check.sh` (`tsc`, `vitest`, `vite build`, acceptance tests).
- Keep non-blocking style nits to at most 5 items.
