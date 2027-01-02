# Playbox

Playbox is a responsive browser arcade built with React, TypeScript and Vite. All 30 catalogue entries now open playable game experiences. Players can browse games without downloading anything or creating an account.

## Live site

https://playbox-corallimits-5919.vercel.app

## Local development

- Node.js 20 or newer
- `npm install`
- `npm run dev`
- `npm run build`

## Playable games

1. Color Switch — match the target colour by rotating the ring.
2. Helix Jump — rotate the tower and drop through safe gaps.
3. Fruit Slice — tap fruit and avoid hazards.
4. 2048 Puzzle — combine tiles with keyboard or touch controls.
5. Ball Sort — sort coloured balls, with undo and restart.
6. Tower Stack — time block drops and keep the tower balanced.
7. Parking Jam — slide vehicles to clear the red car's exit.
8. One Line — trace the required connected dot path.
9. Flying Bird — flap through the moving obstacle course.
10. Bubble Shooter — pop connected groups of matching bubbles.
11. Knife Hit — throw knives without hitting existing ones.
12. Memory Match — find matching pairs and track moves.
13. Sudoku — fill the number grid using row, column and box rules.
14. Tic-Tac-Toe — local two-player classic.
15. Connect Four — local two-player four-in-a-row.
16. Block Blast — place blocks and clear full rows or columns.
17. Word Search — find the listed words in the letter grid.
18. Mahjong Solitaire — clear matching tile pairs.
19. Minesweeper — reveal safe squares and flag mines.
20. Snake Game — eat, grow and avoid collisions.
21. Doodle Jump — bounce higher and beat your height.
22. Match 3 Puzzle — swap adjacent gems to make matches.
23. Water Sort Puzzle — sort coloured layers into tubes.
24. Merge Numbers — combine matching number tiles.
25. Endless Runner — switch lanes to dodge barriers.
26. Brick Breaker — control the paddle and break bricks.
27. Whack-a-Mole — hit moving targets before time runs out.
28. Paper.io Style Game — expand territory across the grid.
29. Draw to Save — draw a protective line with mouse or touch.
30. Idle Clicker — earn coins and buy tap upgrades.

## Product principles

- Responsive layouts and touch-friendly controls.
- Local game state; no account required.
- Free/open-source dependencies; no paid services are required by the app itself.
- No ad scripts or tracking are active. Advertising will only be added after publisher approval and privacy/consent review.

## Deployment and testing

The latest production deployment was built successfully on Vercel from the repository source files. The production URL is above. The current Vercel project is not confirmed as GitHub-connected, so future GitHub pushes may not trigger automatic deployments.

The TypeScript production build passed. This confirms the app compiles, but it is not a substitute for hands-on playtesting every game on real mobile and desktop browsers. Some of the newer titles are compact arcade implementations and should receive another gameplay polish and QA pass before any advertising launch.

## Next steps

1. Connect the GitHub repository to Vercel for automatic production deployments.
2. Playtest all games on mobile and desktop, fix edge cases, and improve game-specific instructions.
3. Add a real support/privacy contact method and verify legal pages.
4. Verify the production domain in Google Search Console and submit the sitemap.
5. Apply for an ad publisher account only when the site has enough original, useful content and meets current publisher policies.
6. Add only the exact publisher-provided ad code and `ads.txt` record after approval. Never use placeholder IDs, self-click ads, incentivized clicks, or purchased traffic.

## Automation principles

- Keep source code in GitHub and deploy from the production branch.
- Use free tiers where available; do not enable paid services without explicit approval.
- Review AI-generated content and code before publishing.
- Keep analytics and advertising disabled until their configuration and privacy disclosures are correct.