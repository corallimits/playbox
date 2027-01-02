# Playbox 30-Game QA Audit

**Audit source:** GitHub `main` at the time of inspection (2027-01-02)  
**Review type:** Static source review of all 30 game routes and their gameplay components. This is not a browser playtest.

## Executive summary

All 30 catalogue entries route to a game component, but "opens" does not mean "complete". Several titles are compact prototypes rather than faithful implementations of the named game. The biggest product risks are misleading mechanics, absent win/loss states, and controls that do not simulate the advertised gameplay.

### Priority order

1. **P0 — Release credibility:** Replace or clearly label the most misleading prototypes: Draw to Save, Doodle Jump, Fruit Slice and Paper.io. Their current interaction is not the core game described in the catalogue.
2. **P1 — Core rules:** Fix Match 3 invalid swaps/no gravity, Merge Numbers' non-adjacent merging, Word Search's non-spatial selection, Mahjong's missing blocked-tile rules, and Bubble Shooter's missing projectile/ceiling/gravity loop.
3. **P1 — Game state:** Add loss/board-stalemate detection to Block Blast and completion/empty-board feedback to Bubble Shooter and other score-only games.
4. **P2 — Controls and polish:** Add keyboard support where appropriate, clear selected/disabled states, responsive board sizing, undo/hints where useful, and consistent end-of-round/restart flows.
5. **P2 — Accessibility:** Add focus-visible and keyboard operation to custom interactive boards, meaningful accessible labels, and reduced-motion-safe game feedback.

## Game-by-game findings

| # | Game | Static review finding | Priority |
|---:|---|---|---|
| 1 | Color Switch | Playable ring/tap loop, but target and ring are randomly reset; little progression or difficulty. | P2 |
| 2 | Helix Jump | Drop decision is a deterministic four-state check, not a moving ball/tower simulation. | P1 |
| 3 | Fruit Slice | Static 3×3 tap grid; no slicing motion or timed waves. Miss counter is unused and the instructions mention three misses that cannot occur. | P1 |
| 4 | 2048 Puzzle | Keyboard, swipe and buttons exist; merge and no-moves checks are present. Needs browser edge-case testing. | P2 |
| 5 | Ball Sort | Core top-ball transfer, solved state and undo are implemented. | P2 |
| 6 | Tower Stack | Moving block, overlap trimming and fail state are implemented. | P2 |
| 7 | Parking Jam | Vehicle selection and one-cell sliding work; puzzle is small and controls are button-based rather than drag. | P2 |
| 8 | One Line | Fixed route puzzle; path is entered by tapping nodes rather than drawing/dragging. | P2 |
| 9 | Flying Bird | Has timed motion, pipe gaps and collision detection. Needs playtesting for difficulty and touch feel. | P2 |
| 10 | Bubble Shooter | Pops adjacent groups, but lacks aiming/projectile shooting, ceiling attachment, gravity and clear completion/stalemate states. | P1 |
| 11 | Knife Hit | Target is static; collision compares raw angles and misses wraparound neighbours near 0°/360°. | P1 |
| 12 | Memory Match | Matching and move counter work; delayed timeout should be checked around rapid restart/unmount. | P2 |
| 13 | Sudoku | Validity checks rows/columns/boxes; fixed puzzle and number-pad controls, but no notes, hints or keyboard entry. | P2 |
| 14 | Tic-Tac-Toe | Two-player turns and win/draw detection are implemented. | P2 |
| 15 | Connect Four | Gravity, four-in-a-row and draw detection are implemented. | P2 |
| 16 | Block Blast | Limited repeating three-shape sequence; no game-over/stalemate detection or shape queue. | P1 |
| 17 | Word Search | Very small 4×4 grid; original selection allowed arbitrary letter order. This audit branch now requires adjacent sequential selection and reports completion. | Fixed in audit branch |
| 18 | Mahjong Solitaire | Any identical pair can be removed; no tile layers or blocked/open-tile rules, so it is not Mahjong Solitaire yet. | P1 |
| 19 | Minesweeper | First click is protected, flood reveal and win/loss states exist. Flag limit and full desktop/mobile QA remain. | P2 |
| 20 | Snake Game | Keyboard, swipe, directional buttons, food and collision states exist. Needs touch/browser testing. | P2 |
| 21 | Doodle Jump | Button only increments a counter; no jumping physics, platforms, falling or collision. | P0 |
| 22 | Match 3 Puzzle | Original swap logic accepted non-matching swaps and did not apply gravity. Audit branch now rejects non-matches and applies column gravity/refill with cascades. | Fixed in audit branch |
| 23 | Water Sort Puzzle | Pour constraints and solved check are present; generated boards need solvability/playtesting checks. | P2 |
| 24 | Merge Numbers | Original version merged any matching value regardless of adjacency and had a random tile action. Audit branch now requires adjacent equal tiles and adds tiles only to empty cells. | Fixed in audit branch |
| 25 | Endless Runner | Three-lane obstacle timing and collision are present; speed/progression is basic. | P2 |
| 26 | Brick Breaker | Latest main already adds automatic ball movement, wall/paddle/brick collisions and win/loss states. Still needs interactive playtesting and tuning. | P2 |
| 27 | Whack-a-Mole | Timed round, moving target and best score are implemented. | P2 |
| 28 | Paper.io Style Game | Movement paints adjacent cells; no trail closure, territory fill, opponent or trail collision. | P0 |
| 29 | Draw to Save | Pointer captures a drawn line, but no hazard simulation or protection test occurs; release simply reports success for a long enough line. | P0 |
| 30 | Idle Clicker | Tap currency and escalating upgrades are implemented. | P2 |

## Changes in this audit branch

- **Match 3:** Rejects swaps that create no match; clears complete runs, applies gravity, refills empty cells and resolves cascades.
- **Merge Numbers:** Requires an adjacent equal tile pair to merge; random tile addition now places a tile only in an empty cell.
- **Word Search:** Requires sequential neighbouring letter selections, resets invalid paths, prevents re-finding completed words and shows a completion message.

## Verification status

- Repository source inspected for all 30 routes and the dedicated game components.
- Changes committed to branch: `playbox/gameplay-qa-fixes`.
- A Vercel preview production build **passed** for the audit branch: `tsc -b` and `vite build` completed; Vite transformed 1,582 modules and emitted the production bundle. The first build attempt used `npm ci` and failed because the repository has no lockfile; retrying with `npm install` succeeded (71 packages installed, 0 reported vulnerabilities). A local build and interactive browser/mobile playtest have **not** been run in this environment.
- No claim is made that all 30 games have passed functional QA.
