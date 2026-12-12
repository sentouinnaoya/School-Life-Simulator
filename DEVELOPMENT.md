# Development Guide

## Tech Stack

- **UI & App Framework:** Next.js 16.5 (static export), React 19.3, TypeScript 5.9, Tailwind CSS 4.3, Redux Toolkit 2.16
- **Game Engine:** Phaser 3.90 (Arcade Physics, Tiled JSON maps, PixelArt rendering)
- **Validation & Persistence:** Zod 4, IndexedDB (`sls_db` versioned saves), LocalStorage (`sls.settings.v1`)
- **Audio:** Original procedural Web Audio API synthesizer (`AudioService`)
- **Testing:** Jest 30, React Testing Library, `fake-indexeddb`, Playwright

## Roadmap Status

- [x] Phase 1 — Project Foundation
- [x] Phase 2 — Game World (6 connected Tiled maps + procedural school tileset)
- [x] Phase 3 — Character System (24 player variants, 9 NPC sprites, A* pathfinding, schedules, anime portrait cutouts)
- [x] Phase 4 — Interaction and Dialogue (Condition/Effect DSL, 30+ dialogue scripts, anime visual-novel `DialogueBox`)
- [x] Phase 5 — Simulation Systems (Time, Energy, Academics, Friendship, Activities, HUD, Evening rollover)
- [x] Phase 6 — Story and Events (8 main story events, 15 character events, 5 calculated endings)
- [x] Phase 7 — Inventory and Persistence (Items, Shop, IndexedDB versioned Save/Load, Relationships, Status, Map, Pause Menu)
- [x] Phase 8 — Polish, Audio, Offline, and Testing (Web Audio BGM/SFX, menu illustration, static export + SW, full test suite)

## Commands

- `npm run dev` — Start Next.js dev server
- `npm run build` — Static export to `out/` and generate `out/sw.js`
- `npm start` — Serve `out/` locally with `scripts/serve.mjs`
- `npm run assets` — Regenerate procedural pixel art (tileset, sprites, item icons) and Tiled JSON maps
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm test` — Run Jest unit, data-integrity, and integration suites
- `npm run e2e` — Run Playwright end-to-end browser tests
