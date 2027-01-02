# Playbox

Playbox is a responsive browser arcade built with React, TypeScript and Vite. Players can browse games without downloading anything or creating an account.

## Live site

https://playbox-corallimits-5919.vercel.app

## Local development

- Node.js 20 or newer
- `npm install`
- `npm run dev`
- `npm run build`

## Current playable games

- 2048 Puzzle — keyboard arrows and touch swipes, score and local best.
- Memory Match — matching pairs, move counter and restart.
- Tic-Tac-Toe — two-player local game, win/draw detection and restart.
- Connect Four — two-player drop-column gameplay, four-in-a-row detection and restart.\n- Ball Sort — touch-friendly colour sorting, move counter, undo and restart.
- Snake — keyboard/touch controls, food, collision and scoring.
- Minesweeper — 9×9 board, 10 mines, flood reveal, tap/right-click flagging, win/loss and restart.
- Whack-a-Mole — 20-second arcade round, quick target movement and locally saved best score.

The other catalogue entries are marked as coming soon. A title is not considered complete until it has real game rules, responsive controls, score/progression where relevant, and tested restart/win/loss behavior.

## Product principles

- Mobile-first responsive layout and desktop support.
- High scores, settings and recently played stored locally.
- No account requirement.
- No ad scripts or tracking are active. Banner, interstitial and rewarded placements will only be integrated after publisher approval, consent/privacy requirements and real ad configuration are in place.
- Free/open-source dependencies; no paid services are required by the app itself.

## Deployment

The production site is deployed on Vercel from GitHub commit `1d413861a811a8f2d3e8e95fb4e26e354524dd5d`. Vercel's production build completed successfully. Automatic Git integration is not confirmed; deployments can be triggered from the connected GitHub source.

## Monetization readiness

Current status:
- No advertising or tracking scripts are active.
- A privacy policy is available at `/privacy.html` and linked from the arcade footer.
- Search metadata, `robots.txt`, and an initial `sitemap.xml` are included.
- No `ads.txt` file is published because there is no approved publisher ID yet.
- No ad placements should be enabled until the site owner has an approved publisher account, has reviewed consent/privacy requirements for the target audience, and has tested placements without disrupting gameplay.

Next steps:
1. Connect the GitHub repository to Vercel so pushes to `main` deploy automatically. The Vercel GitHub integration is not installed yet.
2. Add a real support/privacy contact method and update the privacy page.
3. Verify the production domain in Google Search Console and submit `/sitemap.xml`.
4. Review each playable game on mobile and desktop, then add original game instructions and useful landing-page content.
5. Complete hands-on browser testing for each game on real mobile and desktop devices. A successful production build is not a substitute for gameplay testing.
6. Apply to Google AdSense only when the site has sufficient original, useful content and meets the current publisher policies.
7. After approval, add the exact publisher-provided ad code and `ads.txt` record. Never use placeholder IDs, self-click ads, incentivized clicks, or purchased traffic.

## Automation principles

- Keep source code in GitHub and deploy from the production branch.
- Use free tiers where available; do not enable paid services without explicit approval.
- Review AI-generated content and code before publishing.
- Keep analytics and advertising disabled until their configuration and privacy disclosures are correct.
