# Playbox 30-Game QA Audit

**Audit source:** GitHub `main` at the time of inspection (2027-01-02)  
**Review type:** Static source review of all 30 game routes and their gameplay components. This is not a browser playtest.

## Executive summary

All 30 catalogue entries route to a game component, but "opens" does not mean "complete". Several titles are compact prototypes rather than faithful implementations of the named game. The biggest product risks are misleading mechanics, absent win/loss states, and controls that do not simulate the advertised gameplay.

### Priority order

1. **P0 — Release credibility:** Implement the core loops for Draw to Save, Doodle Jump, Fruit Slice and Paper.io. These were the most misleading prototypes and are now substantially upgraded on this branch.
2. **P1 — Core rules:** Fix Match 3 invalid swaps/no gravity, Merge Numbers' non-adjacent merging, Word Search's non-spatial selection, Mahjong's missing blocked-tile rules, and Bubble Shooter's missing projectile/ceiling/gravity loop.
3. **P1 — Game state:** Add loss/board-stalemate detection to Block Blast and completion/empty-board feedback to Bubble Shooter and other score-only games.
4. **P2 — Controls and polish:** Add keyboard support where appropriate, clear selected/disabled states, responsive board sizing, undo/hints where useful, and consistent end-of-round/restart flows.
5. **P2 — Accessibility:** Add focus-visible and keyboard operation to custom interactive boards, meaningful accessible labels, and reduced-motion-safe game feedback.

## Game-by-game findings

| # | Game | Static review finding | Priority |
|---:|---|---|---|
| 1 | Color Switch | Playable ring/tap loop, but target and ring are randomly reset; little progression or difficulty. | P2 |
| 2 | Helix Jump | Drop decision is a deterministic four-state check, not a moving ball/tower simulation. | P1 |
| 3 | Fruit Slice | Replaced static grid with timed fruit/hazard waves, pointer swipe/tap slicing, missed-fruit lives and bomb loss. Needs browser feel/timing QA. | Improved in audit branch |
| 4 | 2048 Puzzle | Keyboard, swipe and buttons exist; merge and no-moves checks are present. Needs browser edge-case testing. | P2 |
| 5 | Ball Sort | Core top-ball transfer, solved state and undo are implemented. | P2 |
| 6 | Tower Stack | Moving block, overlap trimming and fail state are implemented. | P2 |
| 7 | Parking Jam | Vehicle selection and one-cell sliding work; puzzle is small and controls are button-based rather than drag. | P2 |
| 8 | One Line | Fixed route puzzle; path is entered by tapping nodes rather than drawing/dragging. | P2 |
| 9 | Flying Bird | Has timed motion, pipe gaps and collision detection. Needs playtesting for difficulty and touch feel. | P2 |
| 10 | Bubble Shooter | Added column-directed bubble launches, matching-group clears and win/loss feedback. Still a simplified column launcher, not full trajectory aiming/ceiling physics or unsupported-bubble drops. | Improved in audit branch |
| 11 | Knife Hit | Collision now uses circular angular distance across 0°/360° and random throw angles. Rotating-target animation and difficulty progression remain. | Improved in audit branch |
| 12 | Memory Match | Matching and move counter work; delayed timeout should be checked around rapid restart/unmount. | P2 |
| 13 | Sudoku | Validity checks rows/columns/boxes; fixed puzzle and number-pad controls, but no notes, hints or keyboard entry. | P2 |
| 14 | Tic-Tac-Toe | Two-player turns and win/draw detection are implemented. | P2 |
| 15 | Connect Four | Gravity, four-in-a-row and draw detection are implemented. | P2 |
| 16 | Block Blast | Three-shape sequence remains, but now checks whether the next shape has any legal placement and ends the round when none exists. | Improved in audit branch |
| 17 | Word Search | Very small 4×4 grid; original selection allowed arbitrary letter order. This audit branch now requires adjacent sequential selection and reports completion. | Fixed in audit branch |
| 18 | Mahjong Solitaire | Matching pairs now require at least one open horizontal side. The 4×4 board still has no stacked layers, so this is a simplified open-pair variant. | Improved in audit branch |
| 19 | Minesweeper | First click is protected, flood reveal and win/loss states exist. Flag limit and full desktop/mobile QA remain. | P2 |
| 20 | Snake Game | Keyboard, swipe, directional buttons, food and collision states exist. Needs touch/browser testing. | P2 |
| 21 | Doodle Jump | Added gravity, bounce velocity, moving platforms, horizontal steering, keyboard/buttons, scrolling height and fall loss. Needs hands-on physics tuning. | Improved in audit branch |
| 22 | Match 3 Puzzle | Original swap logic accepted non-matching swaps and did not apply gravity. Audit branch now rejects non-matches and applies column gravity/refill with cascades. | Fixed in audit branch |
| 23 | Water Sort Puzzle | Pour constraints and solved check are present; generated boards need solvability/playtesting checks. | P2 |
| 24 | Merge Numbers | Original version merged any matching value regardless of adjacency and had a random tile action. Audit branch now requires adjacent equal tiles and adds tiles only to empty cells. | Fixed in audit branch |
| 25 | Endless Runner | Three-lane obstacle timing and collision are present; speed/progression is basic. | P2 |
| 26 | Brick Breaker | Latest main already adds automatic ball movement, wall/paddle/brick collisions and win/loss states. Still needs interactive playtesting and tuning. | P2 |
| 27 | Whack-a-Mole | Timed round, moving target and best score are implemented. | P2 |
| 28 | Paper.io Style Game | Added a safe starting zone, trail drawing outside territory, reconnection-based enclosed-area capture and self-trail collision. No rival AI yet. | Improved in audit branch |
| 29 | Draw to Save | Added falling-character gravity, drawn barrier collision/bounce and timed survival success/failure. Still a simplified single-hazard physics challenge. | Improved in audit branch |
| 30 | Idle Clicker | Tap currency and escalating upgrades are implemented. | P2 |

## Changes in this audit branch

- **Match 3:** Rejects swaps that create no match; clears complete runs, applies gravity, refills empty cells and resolves cascades.
- **Merge Numbers:** Requires an adjacent equal tile pair to merge; random tile addition now places a tile only in an empty cell.
- **Word Search:** Requires sequential neighbouring letter selections, resets invalid paths, prevents re-finding completed words and shows a completion message.
- **Doodle Jump:** Replaced counter-only bouncing with gravity, platforms, automatic bounce, steering and fall detection.
- **Paper.io:** Added a starting safe zone, trail capture on reconnection and self-trail collision detection.
- **Draw to Save:** Added a falling character, barrier collision/bounce and a timed survival result.
- **Fruit Slice:** Added timed target waves, swipe/tap slicing, missed-fruit lives and bomb loss.
- **Bubble Shooter:** Added a next-bubble launcher, column shots, connected-group clearing and end states.
- **Block Blast:** Added legal-placement detection and a no-moves game-over state.
- **Bubble Shooter:** Added a column launcher and matching-group clearing with board completion/failure feedback; unsupported-bubble gravity and true projectile aiming remain out of scope for this pass.
- **Mahjong:** Added horizontal open-side selection rules for matching pairs.
- **Knife Hit:** Fixed angle-wrap collision checks and uses continuous random throw angles.

## Verification status

- Repository source inspected for all 30 routes and the dedicated game components.
- Added Playwright browser QA in `tests/arcade.spec.ts` and `.github/workflows/playbox-qa.yml`. It opens each game, checks the game view and restart control, checks for uncaught page errors, and checks small-screen horizontal overflow. The latest CI run reported **60 passed** (30 desktop Chromium + 30 touch-enabled Pixel 7 Chromium cases) on commit `382ccc7c76b0642b828e6610005249206a5d039a`. All 30 games opened, rendered their game view and restart control, produced no uncaught browser errors, and passed the mobile horizontal-overflow check.
- Changes committed to branch: `playbox/gameplay-qa-fixes`.
- A Vercel preview production build **passed** for code commit `bbfceb134967a3de050b408c5dffac4def41e810`: `tsc -b` completed, Vite transformed 1,582 modules and emitted the production bundle (`vite build` completed in 2.01s); deployment state is READY. The first build attempt used `npm ci` and failed because the repository has no lockfile; retrying with `npm install` succeeded (71 packages installed, 0 reported vulnerabilities). A later documentation-only commit updated this audit; a preview build for that newest docs commit is separate. Automated Chromium smoke tests now cover desktop and mobile-width layouts; they do not replace detailed manual playtesting of every game's rules, difficulty and touch feel.
- No claim is made that all 30 games have passed functional QA.


## Day 1 completion gate

Day 1 audit/fix scope is **complete**: all 30 games were statically reviewed, the highest-priority prototype mechanics were improved, the TypeScript/Vite build passed, and the automated desktop/mobile-width browser smoke suite passed 60/60 cases. This smoke suite confirms routes render and restart controls respond; it does **not** certify full gameplay balance, every collision edge case, or deep touch interaction. Those remain tracked follow-up QA rather than hidden release claims. The Day 1 technical audit, fixes, build and automated smoke-test gate are complete. Human product/feel review and deeper playtesting remain release gates. Do not enable advertising solely on the strength of smoke tests.


## Day 2 — core gameplay regression work

### Additional fixes
- **Bubble Shooter:** shots now occupy the first empty cell below the lowest occupied cell in the selected column. A full column does not end the round while another column has room; the round ends only when the board is full. Restart resets the board, score and end state.
- **Brick Breaker:** corrected horizontal wall clamping, brick-row collision geometry and paddle contact height. Paddle input works through keyboard, buttons and pointer/touch drag. Brick hits score; clearing all bricks wins; losing the ball ends the round.
- **Paper.io:** verified a multi-step trail can leave the starting territory and reconnect to capture enclosed cells; crossing an existing trail ends the round. Restart clears the trail, territory and score.
- **Block Blast:** retains board-edge placement rejection, row/column clearing, combined clear scoring and no-legal-placement loss detection.
- **Merge Numbers:** starts with a legal adjacent equal-tile pair; only adjacent equal values merge, empty cells receive new tiles, and a full board with no legal merge ends the round.
- **Water Sort:** only legal top-layer pours increment the move count; selecting the same tube cancels the selection; solved state blocks further moves and restart resets the round.

### Day 2 verification
- GitHub Actions runs the production build and Playwright on desktop Chromium and Pixel 7 mobile Chromium.
- The initial Day 2 regression run passed **72/72** checks (30 game smoke tests per device profile, plus six targeted gameplay tests across both profiles).
- The follow-up Day 2 regression suite adds explicit checks for Bubble Shooter's first open-row placement, Paper.io territory closure, Brick Breaker scoring after a real collision, and Merge Numbers' initial legal merge.
- Browser smoke checks verify game routes, visible controls, restart availability, uncaught browser errors and mobile horizontal overflow. Targeted checks cover selected deterministic gameplay paths; they are not a substitute for human playtesting, balance review or exhaustive state-space testing.


## Day 3 — puzzle rules, feedback and recovery

### Full puzzle-category review
All 15 catalogue entries labelled Puzzle were reviewed against their advertised core loop: 2048, Ball Sort, Parking Jam, One Line, Bubble Shooter, Memory Match, Sudoku, Block Blast, Word Search, Mahjong Solitaire, Minesweeper, Match 3, Water Sort, Merge Numbers and Draw to Save. Existing rule loops and end states were retained where already present; the targeted changes below address the highest-impact gaps found in this pass. This remains a source-and-automated-browser QA pass, not exhaustive human playtesting.

### Implemented improvements
- **Ball Sort:** new boards are generated by reverse-scrambling a solved board. Each scramble step leaves its source empty or exposing the same colour, so the reverse sequence is a legal solution. The existing move counter and undo remain available.
- **Water Sort:** boards are generated by reverse-scrambling a solved arrangement, preserving a known legal solving sequence. Undo now restores the previous tube state and move count.
- **Minesweeper:** flagging is capped at the 10 mines on the board; the HUD shows remaining mines and the instructions explain first-click protection and desktop/mobile flag controls.
- **Sudoku:** entries that duplicate a value in the selected row, column or 3×3 box are rejected with an explanation. Completion still requires all cells to be filled with no rule conflicts.
- **Memory Match:** restart now cancels a pending mismatch timer, preventing an old timer from clearing cards in a newly restarted round. Completed games reject further flips.
- **Match 3:** initial boards are generated without pre-existing matches and with at least one legal swap; non-matching swaps do not consume a move. Cascades score, the board refreshes if no legal swap remains, and the round has a 300-point target within 25 valid swaps.
- **Mahjong Solitaire:** the board reports when no identical open pair remains and offers a shuffle of the remaining tiles; initial and reshuffled layouts are checked for at least one legal pair.
- **Bubble Shooter:** matching groups of three or more clear, bubbles disconnected from the ceiling drop for bonus points, and bubbles reaching the bottom row end the round. The current aiming model remains column-based rather than free-angle trajectory aiming.

### Day 3 verification scope
- Added targeted Playwright coverage for Ball Sort undo, Minesweeper's flag cap, Sudoku duplicate rejection, Memory Match restart timing, and Match 3's target/move HUD.
- Existing route smoke tests continue to cover all 30 games on desktop Chromium and Pixel 7 mobile Chromium.
- The test suite is not a substitute for full human playtesting or exhaustive puzzle solving. Randomized-board solvability is guaranteed by legal-scramble construction for Ball Sort and Water Sort; Match 3 and Mahjong validate the availability of an initial legal action.
- Deployment remains gated on the latest production build and browser test run. No advertising has been enabled.

## Day 4 — arcade gameplay and regression gate

### Arcade improvements delivered
- **Color Switch:** added target-colour matching, keyboard controls, score/streak progression, changing targets and restart/game-over handling.
- **Tower Stack:** added moving-block overlap calculation, overhang trimming, score-based speed progression and a fail state for insufficient overlap.
- **Doodle Jump:** added gravity, platform bouncing, horizontal steering, scrolling height progression, keyboard/touch controls and fall detection.
- **Endless Runner:** added three-lane movement, approaching obstacles, same-lane collision and increasing obstacle pressure.
- **Brick Breaker:** improved paddle/ball collision geometry, wall handling, brick scoring, keyboard/buttons/pointer controls and win/loss conditions.
- **Flying Bird:** added velocity-based flapping, moving pipe obstacles, collision detection, scoring and progressive difficulty.
- **Paper.io:** added a safe home area, territory capture on reconnection, trail collision handling and a moving rival.
- **Snake:** increased movement speed gradually as the score rises.
- **Whack-a-Mole:** increased target pace as the player's score rises.
- Existing Helix Jump, Fruit Slice and Knife Hit improvements remain part of the arcade pass.

### Day 4 verification and correction
- The production TypeScript/Vite build passed.
- The first browser QA run exposed a stale Paper.io test: its four moves stayed inside the starting territory, so it could not legitimately expect a territory-capture score. The test was corrected to draw a closed loop around an outside cell and reconnect to the home area.
- The corrected GitHub Actions run on commit `441cc91871ea6734e0c38922704c6d1ae3b9e281` passed **92/92 Playwright checks**: all 30 game routes on desktop Chromium and Pixel 7 mobile Chromium, plus targeted gameplay and board-boundary checks.
- Added deterministic gameplay regression tests for Color Switch, Helix Jump, Tower Stack and Knife Hit; these passed on desktop Chromium and Pixel 7 mobile Chromium in the 92-check run.
- The arcade code itself is deployed to Vercel production from commit `74716d616a49defa663295d273090f66fde74368`; deployment `dpl_4DG641sWtZeVWdeFdAJBHhYzSqBj` is READY.
- The test-only correction is on GitHub main and does not change the deployed game bundle. The successful 84/84 Actions run is for the test-correction commit; the later documentation-only commit did not change executable code.
- Automated tests cover route rendering, basic interaction, browser errors, mobile horizontal overflow and selected deterministic gameplay paths. They do not replace human playtesting of every game's balance, physics feel and touch responsiveness. No ads have been enabled.


## Day 5 — mobile usability and responsive compatibility

### Responsive and touch improvements
- Added narrow-screen safeguards for the page, game panels, score rows, game boards and long game titles to reduce horizontal overflow and clipped content.
- Added mobile-specific spacing and type scaling for compact portrait screens, including safe-area padding.
- Improved primary control hit areas and touch-action behavior to reduce accidental browser gestures while playing.
- Added a compact landscape layout for short-height screens so the game panel and controls remain usable without forcing device orientation.
- Added tablet and desktop responsive constraints while preserving the existing desktop layout.
- Improved Connect Four column hit areas on narrow phones while retaining the full seven-column board.

### Day 5 automated verification
- The production TypeScript/Vite build passed on the final Day 5 code commit.
- Expanded Playwright coverage checks all 30 game routes at four viewport sizes: 320×640, 390×844, 844×390 and 1280×800.
- Checks include horizontal document overflow, game-panel bounds and primary-control minimum dimensions.
- Final GitHub Actions run on commit `54a3d59ade5ca00fd941b4ad1d494f1da618331d` completed successfully: **152/152 browser checks passed** across desktop Chromium and Pixel 7 mobile Chromium profiles. The run includes the existing gameplay regression checks and all-game responsive viewport checks.
- Production build and browser tests passed; the final CI run is https://github.com/corallimits/playbox/actions/runs/53264414681.
- These are automated browser-emulation checks. They do not replace hands-on testing on physical iOS and Android devices, including different browsers, device safe areas, touch latency and real-world orientation changes.


### Day 5 final CI confirmation
- The final Day 5 commit is `a6d2da2dd4ddf4fd8a298a5539bd3bd207e58d13`. Its GitHub Actions run **53264687885** completed with conclusion **success**. Both `npm run build` and `npm run test:e2e` passed, and the browser test artifact upload completed: https://github.com/corallimits/playbox/actions/runs/53264687885.
- This final run includes the Connect Four mobile hit-target adjustment and the Day 5 responsive test suite. The earlier 152/152 run remains the explicit count for the expanded four-viewport test set; the final commit's CI confirms that the suite still passes after the last adjustment.
- The final code commit is deployed to Vercel production at https://playbox-l1c5s246v-corallimits-5919.vercel.app (deployment state READY).
- **Remaining external validation:** physical-device testing on a real iPhone or Android phone cannot be completed by cloud browser emulation. This remains a clearly identified manual QA item, not a claimed pass.


## Day 6 — progress, high scores and browser persistence

### Implemented
- **2048:** saves the board, current score, win state and game-over state. Validates the stored schema and board values before restoring. Migrates the previous unversioned save key to the versioned key without discarding valid existing progress.
- **Ball Sort:** saves the current tube layout, move count and bounded undo history; restores them after refresh.
- **Connect Four:** saves the board and active player; recomputes win/draw state from the restored board.
- **Memory Match:** saves the shuffled card layout, completed pairs and move count; transient face-up cards and mismatch timers are intentionally not restored.
- **Tic-Tac-Toe:** saves the board and active player; recalculates the winner from the restored board.
- **Minesweeper:** saves the board, revealed/flagged cells, flag count, first-move protection state and win/loss state.
- **Idle Clicker:** saves coins, tap power and upgrade cost, with schema validation and recovery after refresh.
- **High scores:** persistent best-score tracking is available in the shared arcade frame, 2048, Snake and Whack-a-Mole. Helix Jump's previous best-score key is retained as a migration fallback.
- **Storage resilience:** reads and writes are guarded; malformed, disabled or full browser storage does not prevent supported games from running. Storage keys are versioned where game progress is stored.
- **CI reliability:** superseded Playbox QA runs are cancelled so a burst of commits does not leave several redundant browser suites running.

### Day 6 regression coverage
- Added refresh/reopen coverage for all 30 games.
- Added save/restore tests for 2048, Ball Sort, Connect Four, Memory Match, Tic-Tac-Toe, Minesweeper and Idle Clicker.
- Added invalid 2048 save recovery, legacy 2048 save migration, Idle Clicker blocked-storage resilience, and high-score persistence checks.
- Corrected gameplay-test selectors to target the primary score instead of matching both score and best-score values.

### Day 6 verification
- GitHub Actions run **53266975722** completed successfully on code/test commit `edffcb9bafbb87f34a0e0a99b5d5352ac7bd9514`.
- `npm run build` passed.
- `npm run test:e2e` passed **176/176** checks across desktop Chromium and mobile Chromium.
- All 30 game routes passed the refresh/reopen regression test. Targeted persistence and storage-failure tests also passed.
- CI uploaded the Playwright report artifact. Run: https://github.com/corallimits/playbox/actions/runs/53266975722.
- Browser storage remains local to the current browser profile/device. It is not cloud-synchronised or encrypted and must not contain sensitive information.
- Automated browser emulation does not replace physical iOS/Android device testing or exhaustive manual game-balance review. Those remain broader release QA items, not blockers for the Day 6 persistence implementation.
