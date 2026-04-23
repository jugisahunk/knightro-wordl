---
date: 2026-04-22
author: Knightro
mode: Incremental
trigger_type: New requirement (dogfooding feedback)
scope_classification: Minor
project_phase_at_proposal: Post-launch (all 6 epics done)
---

# Sprint Change Proposal — Post-Launch Layout & Accessibility Refinements

## Section 1: Issue Summary

After several days of daily use, the product owner (Knightro) surfaced four concrete visual / usability issues with the shipped post-solve and analytics experiences. All four are refinements of already-shipped behavior introduced in Epic 6 (Analytics and History):

1. **Collapsed post-solve grid feels like elements are "disappearing"** — Story 6.6 collapsed the game board to only the winning row on desktop to fit the three-column layout without scrolling. In practice, the visual loss of the full grid is worse than the scroll savings; the solve feels incomplete.
2. **Funnel and etymology feel "pinned to the edges"** — Related to #1: with the board collapsed to a single row, the flanking funnel (left) and etymology (right) feel orphaned against the viewport edges rather than anchored to the grid as a unified "game portal".
3. **Analytics view sections all expanded is overwhelming** — Funnel History, Starting Word Effectiveness, and Past Puzzle Browser (Stories 6.2, 6.3, 6.4) all render expanded and stacked. Navigating between them requires scrolling past everything.
4. **Present-state secondary indicator (`·` middle dot) is too faint** — Story 6.5 added a middle dot as the color-independent indicator for "present / wrong position" tiles. User feedback (from a colorblind tester Knightro shared with) indicates the dot is too small/faint to read at a glance — undermining the accessibility purpose of the indicator.

**Discovery context:** Dogfooding over several days of daily use. No production incident, no stakeholder pressure — organic polish feedback from the sole user / product owner.

## Section 2: Impact Analysis

### Epic Impact

- **No in-progress epic exists** — all six epics are `done` in [sprint-status.yaml](_bmad-output/implementation-artifacts/sprint-status.yaml).
- **Add Epic 7: "Post-Launch Layout & Accessibility Refinements"** — cohesive small batch of UI polish stories that share the same area of the codebase (GameView, PostSolveTransition, GameTile, AnalyticsView).
- No existing epics become obsolete; no resequencing.

### Story Impact

Three new stories under Epic 7:
- **Story 7.1** — Post-Solve Game Portal Layout (supersedes board-collapse behavior from Story 6.6 AC)
- **Story 7.2** — Collapsible Analytics Sections (refines presentation of Stories 6.2, 6.3, 6.4)
- **Story 7.3** — Stronger Present-State Secondary Indicator (refines Story 6.5 indicator choice)

No rollback of prior stories — all are `done`; 7.x stories amend them forward.

### Artifact Conflicts

| Artifact | Conflict? | Action |
|---|---|---|
| [prd.md](_bmad-output/planning-artifacts/prd.md) | No functional conflict | No change needed. NFR7/NFR8 (WCAG AA) must be preserved — captured in Story 7.3 AC. |
| [architecture.md](_bmad-output/planning-artifacts/architecture.md) | None | No change. Same component boundaries, no new dependencies or data models. |
| [ux-design-specification.md](_bmad-output/planning-artifacts/ux-design-specification.md) | Yes — 2 areas | **(a)** Post-solve layout guidance needs update to reflect "full grid flanked by funnel + etymology, no collapse". **(b)** Secondary indicator reference ("dot for present") becomes "○ hollow circle (or dev-selected equivalent) for present". |
| [epics.md](_bmad-output/planning-artifacts/epics.md) | Superseded AC | Append Epic 7 with Stories 7.1–7.3. Mark Story 6.6 AC for board-collapse and Story 6.5 AC for "dot" as superseded by forward references to 7.1 and 7.3 respectively (non-destructive — keep history). |

### Technical Impact

- **Files touched (estimate):**
  - [GameView.vue](src/views/GameView.vue) — stop computing `collapseToRow` post-solve
  - [GameBoard.vue](src/components/game/GameBoard.vue) — retain or remove `collapseToRow` prop (depending on other callers)
  - [PostSolveTransition.vue](src/components/layout/PostSolveTransition.vue) — adjust grid-template-columns / alignment for "hugging" layout
  - [GameTile.vue](src/components/game/GameTile.vue) — replace present-state indicator character; tune CSS
  - [AnalyticsView.vue](src/views/AnalyticsView.vue) — wrap each analytics section in a new CollapsibleSection
  - New: `src/components/layout/CollapsibleSection.vue` — reusable disclosure primitive
- **Tests:**
  - Existing e2e coverage (Story 4.5, 6.6 tests) may need selector updates if they assert collapsed-row post-solve state. Coverage of the new behavior should be added at e2e level for the portal layout.
  - Unit tests for CollapsibleSection (open/close, aria-expanded, keyboard toggle).
- **CI/CD, deploy, infra:** No change.

## Section 3: Recommended Approach

**Selected path: Option 1 — Direct Adjustment.**

### Rationale

| Option | Viable? | Effort | Risk | Notes |
|---|---|---|---|---|
| **Direct Adjustment** — new Epic 7 | ✅ | Low | Low | Small, cohesive, isolated UI changes in already-known areas of the codebase |
| Potential Rollback | ❌ | Med | Low | User wants refinement, not reversal. Rolling back 6.5/6.6 throws away working accessibility and layout infrastructure |
| PRD MVP Review | ❌ | — | — | MVP shipped long ago; scope reduction is not the question |

### Effort Estimate

- **Story 7.1:** ~2–3 hours (CSS/layout; mostly unwinding 6.6's collapse logic + alignment tuning)
- **Story 7.2:** ~3–4 hours (new reusable component + wiring + a11y + keyboard tests)
- **Story 7.3:** ~1–2 hours (character swap + contrast verification + side-by-side eyeball check)
- **Total:** ~1 small sprint; all three can be done in sequence by a single developer without coordination overhead

### Risk Assessment

- **Low regression risk** — changes are cosmetic/presentational, no data or game-logic changes
- **Accessibility regression risk** — Story 7.3 must preserve NFR7/NFR8 contrast; AC includes this check
- **E2E test churn** — minimal; any test asserting `.game-board--collapsed` class post-solve needs updating (Story 7.1 implementation concern, not a blocker)

### Timeline Impact

No external deadline. The app is live and being used; these are comfort-level improvements.

## Section 4: Detailed Change Proposals

### Proposal 1 — Story 7.1: Post-Solve Game Portal Layout

**Artifact:** [epics.md](_bmad-output/planning-artifacts/epics.md) — append to new Epic 7.

**Supersedes:** Story 6.6 AC clauses mandating board collapse to winning row post-solve.

**OLD (Story 6.6 AC excerpt):**
> **Given** a completed puzzle on a desktop viewport (>= 1024px wide)
> **When** the post-solve transition completes
> **Then** a three-column layout is displayed: funnel chart (left), **game board collapsed to winning row** (center), etymology card (right)
>
> **Given** the post-solve board on desktop
> **When** the transition completes
> **Then** the board **collapses to show only the winning row** (or final failed row), freeing vertical space for the three-column layout

**NEW (Story 7.1):**

> #### Story 7.1: Post-Solve Game Portal Layout
>
> As a player,
> I want the full guess grid, funnel, and etymology card to remain visible together as a "game portal" after solving,
> So that the post-solve view feels like a unified, visually balanced finale rather than having elements disappear or shift to the edges.
>
> **Acceptance Criteria:**
>
> **Given** a completed puzzle on a desktop viewport (>= 1024px wide)
> **When** the post-solve transition completes
> **Then** the full 6-row guess grid remains visible in its gameplay form (not collapsed)
> **And** the funnel chart hugs the left edge of the grid
> **And** the etymology card hugs the right edge of the grid
> **And** the three elements form a centered, visually balanced "portal" with consistent vertical alignment
>
> **Given** the flanking layout on desktop
> **When** the window is resized or zoomed
> **Then** the funnel, grid, and etymology remain hugged against the grid (no orphaned gaps pinned to viewport edges)
>
> **Given** a completed puzzle on a narrow viewport (< 1024px)
> **When** the post-solve transition completes
> **Then** the layout falls back to the current vertical stacked arrangement (grid, funnel, etymology)
>
> **Given** the post-solve desktop layout
> **When** `prefers-reduced-motion` is set to reduce
> **Then** no additional animation is introduced by this story beyond what Story 6.6 already defined
>
> **Files expected to change:**
> - [GameView.vue](src/views/GameView.vue) — stop computing `collapseToRow` post-solve
> - [GameBoard.vue](src/components/game/GameBoard.vue) — retain `collapseToRow` prop if used elsewhere; otherwise remove
> - [PostSolveTransition.vue](src/components/layout/PostSolveTransition.vue) — adjust grid/align so funnel and etymology flank the full grid without outer gap

**Rationale:** Direct user feedback after multi-day dogfooding. The collapsed row was introduced in Story 6.6 to fit everything without scrolling; the visual loss outweighs the vertical savings at typical desktop heights. The grid is the emotional anchor of the solve — keeping it whole makes the post-solve feel like a portrait of the work just done.

**Companion UX spec amendment** (see [ux-design-specification.md](_bmad-output/planning-artifacts/ux-design-specification.md)):

- Update any clause inherited from Story 6.6 that says *"board collapsed to winning row"* to read *"full guess grid centered, funnel and etymology flanking (hugging) the grid, no collapse"*.

---

### Proposal 2 — Story 7.2: Collapsible Analytics Sections

**Artifact:** [epics.md](_bmad-output/planning-artifacts/epics.md) — append to Epic 7.

**NEW (Story 7.2):**

> #### Story 7.2: Collapsible Analytics Sections
>
> As a player reviewing my stats,
> I want the Funnel History, Starting Word Effectiveness, and Past Puzzle Browser sections to be collapsible,
> So that I can scan the analytics view quickly and focus on one section at a time without scrolling past everything.
>
> **Acceptance Criteria:**
>
> **Given** the analytics view
> **When** the page first loads
> **Then** each of the three sections (Funnel History, Starting Word, Past Puzzles) is rendered as a collapsible disclosure with a clear header showing the section title and a collapse/expand affordance
>
> **Given** a section is collapsed
> **When** the player clicks or activates the section header
> **Then** the section expands to reveal its content
> **And** the expand/collapse affordance reflects the new state (e.g. rotated chevron)
>
> **Given** a section is expanded
> **When** the player clicks or activates the header again
> **Then** the section collapses and its content is hidden (not unmounted — state is preserved)
>
> **Given** any collapsible section
> **When** the player navigates by keyboard (Tab to header, Enter/Space to toggle)
> **Then** the section toggles without mouse input
> **And** focus ring follows `focus-visible` conventions already used in the app
> **And** `aria-expanded` reflects current state; header uses semantic `<button>` or equivalent
>
> **Given** the initial collapsed/expanded defaults
> **When** the page loads
> **Then** defaults are: Funnel History **expanded**, Starting Word **collapsed**, Past Puzzles **collapsed**
> *(rationale: Funnel History is the primary technique-fingerprint view per PRD Journey 4; others are exploratory)*
>
> **Given** collapse state
> **When** the player navigates away and returns
> **Then** collapse state is ephemeral (not persisted) — analytics view always opens with defaults
>
> **Given** `prefers-reduced-motion` is set to reduce
> **When** a section is toggled
> **Then** expand/collapse happens instantly (no height animation)
>
> **Files expected to change:**
> - [AnalyticsView.vue](src/views/AnalyticsView.vue) — wrap each of the three section components in a `<CollapsibleSection>` with title + defaultOpen prop
> - **New:** `src/components/layout/CollapsibleSection.vue` — reusable disclosure primitive (header button, chevron, aria-expanded, content slot)
> - [FunnelHistorySection.vue](src/components/analytics/FunnelHistorySection.vue), [StartingWordSection.vue](src/components/analytics/StartingWordSection.vue), [PastPuzzleSection.vue](src/components/analytics/PastPuzzleSection.vue) — existing h2/h3 heading may move into the CollapsibleSection header; internals unchanged

**Rationale:** Analytics view has grown to three meaningful sections (6.2, 6.3, 6.4). All-expanded makes the page long and unfocused, working against the PRD's "quiet capability" ethos. Disclosures match the myNoise/Miro "peripheral access" inspiration already embedded in the UX spec — show depth on demand.

---

### Proposal 3 — Story 7.3: Stronger Present-State Secondary Indicator

**Artifact:** [epics.md](_bmad-output/planning-artifacts/epics.md) — append to Epic 7.

**Supersedes:** Story 6.5 AC clause specifying "dot for present".

**NEW (Story 7.3):**

> #### Story 7.3: Stronger Present-State Secondary Indicator
>
> As a colorblind or low-vision player,
> I want the "present but wrong position" tile indicator to be clearly visible at a glance,
> So that I can distinguish present tiles from correct and absent tiles without squinting or relying on color.
>
> **Acceptance Criteria:**
>
> **Given** a tile in the "present" (wrong position) state
> **When** the tile has revealed its feedback
> **Then** a clearly visible secondary indicator is rendered on the tile
> **And** the indicator is visually distinct from both the "correct" indicator (checkmark ✓) and the "absent" state (no indicator)
> **And** the indicator is at least as visually prominent as the ✓ checkmark used for correct tiles (comparable stroke weight / visual area)
>
> **Given** the updated present-state indicator
> **When** viewed in both standard and deuteranopia palettes
> **Then** the indicator meets WCAG AA contrast (4.5:1 minimum) against its tile background (preserves NFR7/NFR8)
>
> **Given** the indicator at typical desktop viewing distances (arm's length on a laptop)
> **When** the tile is scanned peripherally (not focused directly)
> **Then** the present-state indicator is recognizable without needing to lean in or squint
>
> **Given** the tile's accessibility affordances
> **When** a screen reader reads the tile
> **Then** `aria-label="[letter], present"` is preserved (no regression from Story 6.5)
>
> **Given** `prefers-reduced-motion` is set to reduce
> **When** the tile reveals
> **Then** the new indicator appears instantly with the state change (no new animation introduced)
>
> **Recommended candidates** (dev picks whichever reads best; order of preference):
> 1. **Hollow circle ○** (U+25CB) — strong shape, clearly distinct from ✓, no color dependency
> 2. **Open diamond ◇** (U+25C7) — angular, distinct
> 3. **Half-circle / dot pair** — stronger than a single middle dot
>
> Dev should prototype 1–2 candidates against ✓ tiles at real render size, in both palettes, before committing.
>
> **Files expected to change:**
> - [GameTile.vue](src/components/game/GameTile.vue) line 77 — replace `'·'` with chosen indicator character
> - [GameTile.vue](src/components/game/GameTile.vue) `.tile-indicator` CSS (lines ~93–102) — tune font-size/stroke if needed to match ✓ visual weight
> - UX spec — note new indicator choice in consistency patterns → feedback section

**Rationale:** Direct user feedback — `·` (middle dot) introduced in Story 6.5 is too small/faint to be useful as a color-independent indicator, defeating the purpose of the accessibility work. A stronger shape preserves Story 6.5's WCAG-AA intent while actually solving the problem for the user it was meant to help.

## Section 5: Implementation Handoff

**Scope classification: Minor**

All three stories are direct implementation by the Developer agent. No PM/Architect involvement required. No backlog reorganization beyond adding Epic 7.

### Handoff Recipient: Developer Agent (Amelia)

**Deliverables handed over:**
- This Sprint Change Proposal
- Three story specs (to be expanded into full dev-ready story files via `bmad-create-story` for each)
- Pointer to expected files in the codebase (listed in each story)

**Responsibilities:**
- Expand each story in turn via `bmad-create-story`
- Implement via `bmad-dev-story` (Amelia)
- Code review via `bmad-code-review` at story end
- Run/update e2e tests if any assertions touch the changed layout

**Recommended sequence:**
1. Story 7.3 first — smallest, lowest risk, fixes a real accessibility gap
2. Story 7.1 next — layout rework; unblocks the "portal" visual goal
3. Story 7.2 last — new reusable component; can be done anytime but batching at the end is fine

### Success Criteria

- All three stories pass their acceptance criteria
- No regression on WCAG AA contrast (verified in Story 7.3)
- E2E test suite passes after updates (Story 4.5 coverage still green)
- User (Knightro) confirms the dogfooding feedback is resolved after deployment

### Sprint Status Update

After approval, [sprint-status.yaml](_bmad-output/implementation-artifacts/sprint-status.yaml) will be updated to add:
```yaml
# Epic 7: Post-Launch Layout and Accessibility Refinements
epic-7: backlog
7-1-post-solve-game-portal-layout: backlog
7-2-collapsible-analytics-sections: backlog
7-3-stronger-present-state-indicator: backlog
epic-7-retrospective: optional
```

---

## Appendix: Change Navigation Checklist Summary

| Section | Status |
|---|---|
| §1 Trigger & Context | ✅ Done — New requirement, dogfooding evidence |
| §2 Epic Impact | ✅ Done — Add Epic 7; no resequencing |
| §3 Artifact Conflicts | ✅ Done — UX spec + epics.md amendments; PRD/architecture unaffected |
| §4 Path Forward | ✅ Done — Option 1 Direct Adjustment selected |
| §5 Proposal Components | ✅ Done — Complete in sections above |
| §6 Final Review & Handoff | ⏳ Pending user approval of this document |
