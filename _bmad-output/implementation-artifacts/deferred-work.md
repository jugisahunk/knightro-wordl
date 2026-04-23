# Deferred Work

## Deferred from: code review of 7-3-stronger-present-state-indicator (2026-04-22)

- Tests use raw Unicode literals instead of escape sequences (`·`, `✓`, `○`) — pre-existing pattern across unit and E2E test files; low encoding risk in modern tooling. Consider migrating to `'\u25CB'` etc. if encoding issues arise. [src/components/game/GameTile.test.ts:114, e2e/accessibility.spec.ts:104]
- E2E `presentCount === 0` guard branch not exercised — the `if (presentCount > 0)` block in the present-tile indicator test is never triggered when the "crane" guess produces zero present tiles; the edge case is narrow and low-risk but the branch is untested. [e2e/accessibility.spec.ts:102-105]

## Deferred from: code review of 7-1-post-solve-game-portal-layout (2026-04-23)

- No unit test for `board-area-portal` wrapper `data-testid` — pre-existing gap in GameView unit testing pattern; coverage relies on E2E suite only. [src/views/GameView.vue]
- Removed letter-content E2E test has no portal replacement — "collapsed board row displays winning word letters" was spec-intentionally removed; game content correctness is covered by gameplay E2E suite elsewhere. [e2e/post-solve-layout.spec.ts]
- Scroll position not restored in board-area → board-area-portal swap — pre-existing UX behavior; portal renders fresh with scroll at top. [src/views/GameView.vue, src/components/layout/PostSolveTransition.vue]
