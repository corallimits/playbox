# Playbox

A fast, responsive browser arcade built with React, TypeScript and Vite. No accounts or downloads.

## Development

- Node.js 20+
- npm install
- npm run dev
- npm run build

## Product principles

- Touch, keyboard and mouse support where appropriate.
- High scores and preferences stored locally in the browser.
- Isolated game modules as the catalogue grows.
- Advertising remains disabled until publisher IDs, consent, privacy disclosures and policy review are configured.
- No account requirement or tracking by default.

The arcade catalogue targets 30 games. Every title must ship with real mechanics, scoring/state, restart and responsive controls; a catalogue card alone does not count as a finished game. Initial playable titles ship first, with the rest developed in tested batches.

## Build

npm run build creates dist/, suitable for Vercel, Netlify or GitHub Pages with SPA fallback configured.
