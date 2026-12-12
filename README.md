# School Life Simulator — Sakura Academy

**Explore · Interact · Make Memories**

An original, offline, single-player 2D anime-style school-life RPG set at **Sakura Academy (さくら学園)** that runs directly in a desktop web browser.

## Features

- Top-down 2D pixel-art school exploration across 6 connected locations: Entrance, Main Hallway, Classroom 2-A, Library, Cafeteria, and School Rooftop.
- Five original NPCs with daily schedules, 4-direction animated sprites, and anime visual-novel dialogue portraits with 4 expressions each.
- 7-day school-life simulation with timetable, energy, happiness, knowledge, reputation, friendship tiers, activities, inventory, events, and multiple endings.
- Offline persistence via IndexedDB (versioned saves with validation) and LocalStorage (settings), plus static export + service worker caching.

## Installation

Requires **Node.js 22+** and **npm 10+**.

```bash
npm install
```

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Offline Serve

```bash
npm run build
npm start
```

Open `http://127.0.0.1:3000`. After the first page load, the generated service worker caches all static assets for offline play.

## Quality Checks

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm test            # Jest unit & integration tests
npm run e2e         # Playwright E2E tests
```

## Documentation

- [DEVELOPMENT.md](./DEVELOPMENT.md) — Development workflow and roadmap status
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Engine/UI separation and event bridge
- [GAME_SYSTEMS.md](./GAME_SYSTEMS.md) — Simulation rules, schedules, and endings
- [ASSET_LICENSES.md](./ASSET_LICENSES.md) — Provenance and licenses of all assets
- [CHANGELOG.md](./CHANGELOG.md) — Phase-by-phase changelog
