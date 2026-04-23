# Story 7.1: Post-Solve Game Portal Layout

Status: done

**Supersedes:** Story 6.6 AC clauses mandating board collapse to winning row post-solve.
**Second story in Epic 7** (recommended dev sequence: 7.3 → 7.1 → 7.2; 7.3 is done).

## Story

As a player,
I want the full guess grid, funnel, and etymology card to remain visible together as a "game portal" after solving,
So that the post-solve view feels like a unified, visually balanced finale rather than having elements disappear or shift to the edges.

## Acceptance Criteria

1. **Given** a completed puzzle on a desktop viewport (>= 1024px wide) **When** the post-solve transition completes **Then** the full 6-row guess grid remains visible in its gameplay form (not collapsed) **And** the funnel chart hugs the left edge of the grid **And** the etymology card hugs the right edge of the grid **And** the three elements form a centered, visually balanced "portal" with consistent vertical alignment.

2. **Given** the flanking layout on desktop **When** the window is resized or zoomed **Then** the funnel, grid, and etymology remain hugged against the grid (no orphaned gaps pinned to viewport edges).

3. **Given** a completed puzzle on a narrow viewport (< 1024px) **When** the post-solve transition completes **Then** the layout falls back to the current vertical stacked arrangement (grid, funnel, etymology).

4. **Given** the post-solve desktop layout **When** `prefers-reduced-motion` is set to reduce **Then** no additional animation is introduced by this story beyond what Story 6.6 already defined.

## Tasks / Subtasks

- [x] Task 1: Remove `collapseToRow` from `GameView.vue` (AC: 1, 2)
  - [x] Remove the `collapseToRow` computed property (lines 57–60)
  - [x] In the `#center` slot template: remove `:collapse-to-row="collapseToRow"` from `<GameBoard>`
  - [x] Rename wrapper div class from `board-area-collapsed` to `board-area-portal`; add `data-testid="post-solve-board"` for E2E
  - [x] Remove `.board-area-collapsed` CSS block from `<style scoped>`; add `.board-area-portal` if needed

- [x] Task 2: Remove `collapseToRow` prop and collapse logic from `GameBoard.vue` (AC: 1)
  - [x] Remove `collapseToRow?: number | null` from `defineProps` and its default
  - [x] Remove `isCollapsed` and `visibleRows` computed properties
  - [x] Update `v-for` on `board-row` to always iterate `[0, 1, 2, 3, 4, 5]` (inline literal)
  - [x] Remove conditional `:class` for `game-board--collapsed` and `:data-testid` for `collapsed-board` — just use `class="game-board"` and no `data-testid`
  - [x] Remove `.game-board--collapsed` CSS rule

- [x] Task 3: Adjust layout in `PostSolveTransition.vue` so elements hug the grid (AC: 1, 2)
  - [x] Change `.post-solve-horizontal` from `display: grid; grid-template-columns: 1fr auto 1fr` to `display: flex; justify-content: center; align-items: flex-start; gap: 24px;`
  - [x] Remove `:deep(.etymology-card) { max-width: none; }` override — restore the 480px max-width from EtymologyCard

- [x] Task 4: Update unit tests for `GameBoard.test.ts` (AC: 1)
  - [x] Remove the entire `collapseToRow prop` describe block (lines 111–172; 6 tests) — the prop no longer exists
  - [x] Run `npm run test:unit -- GameBoard` to confirm remaining tests pass

- [x] Task 5: Update E2E tests in `post-solve-layout.spec.ts` (AC: 1, 2, 3)
  - [x] Remove "collapsed board shows only 1 row on desktop post-solve" test (replaced by full-board test)
  - [x] Remove "collapsed board row displays the winning word letters" test (no longer relevant)
  - [x] Update "three-column layout has three child areas" test: replace `getByTestId('collapsed-board')` with `getByTestId('post-solve-board')`
  - [x] Add new test: "full board shows 6 rows on desktop post-solve" — solve puzzle on desktop, wait for `post-solve-horizontal`, count `[role="row"]` inside `post-solve-board` → expect 6

- [x] Task 6: Full-suite regression check (AC: all)
  - [x] Run `npm run test:unit` — 385/385 passed (6 removed: the `collapseToRow prop` describe block)
  - [x] Run `npx playwright test` — 18 pre-existing failures (analytics.spec.ts baseline); no new failures
  - [x] Run `npm run build` — production build succeeded, no TypeScript errors
  - [x] Record results in Completion Notes

## Dev Notes

### What Exists — Current State (Story 6.6 behavior to unwind)

**`src/views/GameView.vue`** (lines 53–60, 165–183):
- `isDesktopPostSolve` computed (line 53) — controls when to show horizontal layout; **keep this unchanged**
- `collapseToRow` computed (lines 57–60): `Math.max(0, store.activeRow - 1)` — **remove entirely**
- Desktop center slot (lines 165–183): passes `:collapse-to-row="collapseToRow"` and uses `.board-area-collapsed` wrapper — **remove the prop, rename the class, add testid**

**`src/components/game/GameBoard.vue`** (lines 1–187):
- `collapseToRow?: number | null` prop (line 15) with default `null` — **remove**
- `isCollapsed` computed (line 20): `props.collapseToRow !== null` — **remove**
- `visibleRows` computed (lines 21–26): conditionally returns `[props.collapseToRow!]` or all 6 — **remove; always use `[0,1,2,3,4,5]`**
- `data-testid="collapsed-board"` (line 98): conditional — **remove**
- `:class` with `game-board--collapsed` (line 97) — **remove; always `class="game-board"`**
- `.game-board--collapsed { grid-template-rows: 62px; }` CSS (lines 128–130) — **remove**

**`src/components/layout/PostSolveTransition.vue`** (lines 51–104):
- `.post-solve-horizontal { display: grid; grid-template-columns: 1fr auto 1fr; ... }` (lines 59–67) — **change to flex**
- `.post-solve-horizontal :deep(.etymology-card) { max-width: none; }` (lines 69–71) — **remove**

### What Does NOT Change

- `isDesktopPostSolve` computed in `GameView.vue` — still controls when horizontal layout activates
- `horizontal` prop in `PostSolveTransition.vue` — still used
- The `#center` slot mechanism in `PostSolveTransition.vue` — still used
- `PostSolveTransition.vue` transition animations (funnel-enter, etymology-enter) — untouched
- `prefers-reduced-motion` handling — untouched
- All game logic, stores, persistence, routing — untouched
- Narrow viewport behavior — unchanged (no `isDesktopPostSolve` → no horizontal layout)

### Layout Strategy for "Hugging" Portal

**Problem with current `1fr auto 1fr` grid:**
The outer columns (`1fr`) stretch to fill the remaining viewport width after the center column. This "pins" the funnel and etymology to the viewport edges, not to the grid sides.

**Fix: flex with `justify-content: center`:**
```css
.post-solve-horizontal {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 24px;
  max-height: 100dvh;
  overflow-y: auto;
  padding: 16px;
}
```
Each element sizes to its natural width. The whole group centers in the viewport. No element stretches beyond its content size. Funnel and etymology are adjacent to the grid, not pinned to edges.

**Board natural width:** ~335px (5 × 62px tiles + 4 × 5px gaps)
**FunnelChart:** content-width, narrower than board
**EtymologyCard:** up to 480px (max-width restored by removing the `:deep` override)

### Slot Order in Template
Current `PostSolveTransition.vue` template order in `.post-solve-horizontal`:
1. `<FunnelChart>` (left)
2. `<slot name="center">` (board, middle)
3. `<EtymologyCard>` (right)

With flex layout, DOM order becomes visual order — this is correct for the portal layout.

### Testing Strategy

**Unit tests:**
- Remove the 5 tests in `describe('collapseToRow prop')` in `GameBoard.test.ts` — prop doesn't exist anymore. The first test ("renders all 6 rows when collapseToRow is null") is covered by existing "renders 6 rows" test already in the suite.
- Run isolated: `npm run test:unit -- GameBoard`

**E2E tests (post-solve-layout.spec.ts):**
- Two existing tests reference `data-testid="collapsed-board"` — remove them
- "three-column layout has three child areas" — update to use `data-testid="post-solve-board"`
- Add new test asserting 6 rows visible in the portal board

**Regression concern:**
- Story 4.5 e2e tests (gameplay.spec.ts) — check they don't reference `collapsed-board`; they shouldn't
- The 18 pre-existing E2E failures (analytics + settings:50) noted in Story 7.3 are baseline — watch for no new failures

### Coding Conventions

- Vue components: `<script setup lang="ts">` only (Options API banned)
- TypeScript strict mode — no `any`
- `data-testid` attributes for E2E selectors (per Epic 5 retro guidance)
- CSS: `<style scoped>` in components; no new global tokens needed

### Why This Story Exists

Story 6.6 collapsed the board to one row to fit the three-column layout without vertical scrolling on desktop. Multi-day dogfooding revealed the visual loss outweighs the savings: the collapsed board feels like the "work disappears" and the funnel/etymology appear orphaned against the viewport edges. The full grid is the emotional anchor of the solve. Keeping it whole (and switching to a flex layout that hugs the three elements together) restores the intended "game portal" feeling. See [sprint-change-proposal-2026-04-22.md Proposal 1](_bmad-output/planning-artifacts/sprint-change-proposal-2026-04-22.md).

### References

- [Source: _bmad-output/planning-artifacts/epics.md — Story 7.1](/_bmad-output/planning-artifacts/epics.md) — AC and files expected to change
- [Source: _bmad-output/planning-artifacts/sprint-change-proposal-2026-04-22.md Proposal 1](_bmad-output/planning-artifacts/sprint-change-proposal-2026-04-22.md) — Full rationale
- [Source: src/views/GameView.vue] — collapseToRow computed (lines 57–60), center slot (lines 165–183)
- [Source: src/components/game/GameBoard.vue] — collapseToRow prop (line 15), collapse logic (lines 20–26), CSS (lines 128–130)
- [Source: src/components/layout/PostSolveTransition.vue] — horizontal CSS (lines 59–67), deep override (lines 69–71)
- [Source: src/components/game/GameBoard.test.ts] — collapseToRow tests to remove (lines 111–172)
- [Source: e2e/post-solve-layout.spec.ts] — collapsed-board E2E tests to update/remove (lines 63–111)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- `npm run test:unit --run`: 385/385 passed (29 files) — 6 `collapseToRow prop` tests removed as expected; all remaining tests clean
- `npx playwright test e2e/post-solve-layout.spec.ts`: 8/8 passed — new "full board shows 6 rows" test passes, updated "three-column layout" test passes
- `npx playwright test`: 18 pre-existing failures (analytics.spec.ts baseline, unchanged from Story 7.3 baseline); no new failures introduced
- `npm run build`: production build succeeded (`vite build` OK, PWA generation OK, no TypeScript errors)

### Completion Notes List

**What changed:**

- `src/views/GameView.vue`: Removed `collapseToRow` computed property. In the `#center` slot, removed `:collapse-to-row` prop from `<GameBoard>` and renamed wrapper div from `.board-area-collapsed` to `.board-area-portal` with `data-testid="post-solve-board"`. CSS class renamed accordingly.
- `src/components/game/GameBoard.vue`: Removed `collapseToRow` prop, `isCollapsed` computed, `visibleRows` computed; removed `computed` from Vue imports (no longer needed). Template updated to always iterate `[0, 1, 2, 3, 4, 5]` for rows. Removed `data-testid="collapsed-board"` conditional and `.game-board--collapsed` CSS class.
- `src/components/layout/PostSolveTransition.vue`: Changed `.post-solve-horizontal` from `display: grid; grid-template-columns: 1fr auto 1fr` to `display: flex; justify-content: center; align-items: flex-start; gap: 24px;`. Removed `:deep(.etymology-card) { max-width: none; }` — etymology card max-width 480px restored.
- `src/components/game/GameBoard.test.ts`: Removed the 6-test `collapseToRow prop` describe block.
- `e2e/post-solve-layout.spec.ts`: Removed 2 collapsed-board tests; updated "three-column layout" test to use `data-testid="post-solve-board"`; added "full board shows 6 rows on desktop post-solve" test.

**AC verification:**
- AC 1: Full 6-row grid visible in post-solve horizontal view; funnel and etymology flank the board (flex layout, `justify-content: center`). Verified by E2E test ("full board shows 6 rows on desktop post-solve" passes).
- AC 2: Flex `justify-content: center` ensures elements hug together — no orphaned column stretching to viewport edges.
- AC 3: Narrow viewport (<1024px): `isDesktopPostSolve` is false, so horizontal layout never activates. Verified by existing "horizontal layout does NOT appear on narrow viewport" E2E test.
- AC 4: No new animations introduced. `prefers-reduced-motion` path in PostSolveTransition.vue unchanged.

**Unit tests:** 385/385 green. **E2E post-solve-layout:** 8/8 green. **Build:** success. No regressions.

### File List

- `src/views/GameView.vue` — modified (removed `collapseToRow` computed; center slot: removed prop, renamed wrapper class, added `data-testid`)
- `src/components/game/GameBoard.vue` — modified (removed `collapseToRow` prop, collapse computed/logic, `game-board--collapsed` CSS; removed `computed` import)
- `src/components/layout/PostSolveTransition.vue` — modified (horizontal layout: grid → flex, removed etymology max-width override)
- `src/components/game/GameBoard.test.ts` — modified (removed `collapseToRow prop` describe block, 6 tests)
- `e2e/post-solve-layout.spec.ts` — modified (removed 2 collapsed-board tests, updated 1 test selector, added 1 new full-board test)
- `_bmad-output/implementation-artifacts/7-1-post-solve-game-portal-layout.md` — created (this story file)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — modified (7-1 status: backlog → in-progress → review)

### Review Findings

- [x] \[Review]\[Patch] Flex layout overflow at 1024px viewport threshold — Added `flex-wrap: wrap` to `.post-solve-horizontal` so elements wrap to a second row when the three flex children exceed container width at the 1024px minimum desktop breakpoint. [src/components/layout/PostSolveTransition.vue](src/components/layout/PostSolveTransition.vue)
- [x] \[Review]\[Patch] Dead CSS `transition: grid-template-rows 500ms ease` on `.game-board` — removed; `grid-template-rows` never changes now that rows are always `[0,1,2,3,4,5]`. [src/components/game/GameBoard.vue](src/components/game/GameBoard.vue)
- [x] \[Review]\[Patch] Verify no remaining callers of removed `collapseToRow` prop — verified via grep across project source: zero remaining references in `src/` or `e2e/`. All references are in historical `_bmad-output/` docs only. No action needed.
- [x] \[Review]\[Defer] No unit test for `board-area-portal` wrapper `data-testid` — deferred, pre-existing gap in GameView unit testing pattern
- [x] \[Review]\[Defer] Removed letter-content E2E test has no portal replacement — deferred, spec-intentional removal; game content correctness tested elsewhere in gameplay suite
- [x] \[Review]\[Defer] Scroll position not restored in board-area → board-area-portal swap — deferred, pre-existing UX behavior

### Change Log

- 2026-04-22 — Story 7.1 implementation (Knightro / claude-sonnet-4-6):
  - Removed board-collapse post-solve behavior introduced in Story 6.6. Full 6-row guess grid now remains visible in the desktop post-solve portal view.
  - Changed `PostSolveTransition.vue` horizontal layout from `grid (1fr auto 1fr)` to `flex (justify-content: center)` so funnel and etymology hug the board rather than spanning to viewport edges.
  - Removed `collapseToRow` prop from `GameBoard.vue` entirely (no other callers). Removed associated computed properties, CSS class, and conditional `data-testid`.
  - Updated 6 unit tests (removed) and 3 E2E tests (removed 2, updated 1, added 1 new).
  - Unit suite: 385/385 green. Post-solve-layout E2E: 8/8 green. Build: success. No regressions introduced.
