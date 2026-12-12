# Development Guide

## Tech Stack

- **UI & App Framework:** Next.js 16.5 (static export), React 19.3, TypeScript 5.9, Tailwind CSS 4.3, Redux Toolkit 2.16
- **Game Engine:** Phaser 3.90 (Arcade Physics, Tiled JSON maps, PixelArt rendering)
- **Validation & Persistence:** Zod 4, IndexedDB (saves), LocalStorage (settings)
- **Testing:** Jest 30, React Testing Library, `fake-indexeddb`, Playwright

## Roadmap Status

- [x] Phase 1 — Project Foundation
- [ ] Phase 2 — Game World
- [ ] Phase 3 — Character System
- [ ] Phase 4 — Interaction and Dialogue
- [ ] Phase 5 — Simulation Systems
- [ ] Phase 6 — Story and Events
- [ ] Phase 7 — Inventory and Persistence
- [ ] Phase 8 — Polish, Audio, Offline, and Testing

## Commands

- `npm run dev` — Start Next.js dev server
- `npm run build` — Static export to `out/` and generate `out/sw.js`
- `npm start` — Serve `out/` locally with `scripts/serve.mjs`
- `npm run assets` — Regenerate procedural pixel art and Tiled JSON maps
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm test` — Run Jest unit & integration suite
- `npm run e2e` — Run Playwright browser tests
