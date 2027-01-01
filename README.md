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
- Snake — keyboard/touch controls, food, collision and scoring.
- Minesweeper — 9×9 board, 10 mines, flood reveal, right-click flags, win/loss and restart.
- Whack-a-Mole — 20-second arcade round, quick target movement and locally saved best score.

The other catalogue entries are marked as coming soon. A title is not considered complete until it has real game rules, responsive controls, score/progression where relevant, and tested restart/win/loss behavior.

## Product principles

- Mobile-first responsive layout and desktop support.
- High scores, settings and recently played stored locally.
- No account requirement.
- No ad scripts or tracking are active. Banner, interstitial and rewarded placements will only be integrated after publisher approval, consent/privacy requirements and real ad configuration are in place.
- Free/open-source dependencies; no paid services are required by the app itself.

## Deployment

The current production build is deployed on Vercel. The first deployment was uploaded directly from source files; GitHub automatic deployment still needs the Vercel GitHub integration to be installed and the repository connected.
