# Deferred Work

## Deferred from: code review of 7-3-stronger-present-state-indicator (2026-04-22)

- Tests use raw Unicode literals instead of escape sequences (`·`, `✓`, `○`) — pre-existing pattern across unit and E2E test files; low encoding risk in modern tooling. Consider migrating to `'\u25CB'` etc. if encoding issues arise. [src/components/game/GameTile.test.ts:114, e2e/accessibility.spec.ts:104]
- E2E `presentCount === 0` guard branch not exercised — the `if (presentCount > 0)` block in the present-tile indicator test is never triggered when the "crane" guess produces zero present tiles; the edge case is narrow and low-risk but the branch is untested. [e2e/accessibility.spec.ts:102-105]

## Deferred from: code review of 7-1-post-solve-game-portal-layout (2026-04-23)

- No unit test for `board-area-portal` wrapper `data-testid` — pre-existing gap in GameView unit testing pattern; coverage relies on E2E suite only. [src/views/GameView.vue]
- Removed letter-content E2E test has no portal replacement — "collapsed board row displays winning word letters" was spec-intentionally removed; game content correctness is covered by gameplay E2E suite elsewhere. [e2e/post-solve-layout.spec.ts]
- Scroll position not restored in board-area → board-area-portal swap — pre-existing UX behavior; portal renders fresh with scroll at top. [src/views/GameView.vue, src/components/layout/PostSolveTransition.vue]

## Deferred from: code review of 7-2-collapsible-analytics-sections (2026-04-27)

- `Math.random()` for `contentId` — non-deterministic; bad practice for SSR/snapshot scenarios. Consider module-level counter or `useId()`. Not a risk for current client-side SPA. [src/components/layout/CollapsibleSection.vue:12]
- Inner section `margin-top: 16px` spacing may be off after h2 removal — button bottom-padding (8px) + section margin-top (16px) = 24px gap vs original 12px below h2. Needs visual inspection. [src/components/analytics/FunnelHistorySection.vue:57, StartingWordSection.vue:51, PastPuzzleSection.vue:182]
- No `prefers-reduced-motion` unit test — AC 7 in scope for Task 4 but CSS media query testing in JSDOM requires matchMedia mocking; CSS rule is correct. [src/components/layout/CollapsibleSection.vue:64-67]
- `data-testid` derivation fragile — only whitespace/case normalized; special-character titles or future duplicate titles cause unexpected/colliding IDs. No current risk with three unique alphanumeric titles. [src/components/layout/CollapsibleSection.vue:22]
