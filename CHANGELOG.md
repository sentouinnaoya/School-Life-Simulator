# Changelog

## Phase 1 — Project Foundation

- Initialized Next.js 16.5 (App Router, static export), React 19.3, TypeScript 5.9, Tailwind CSS 4.3, Redux Toolkit 2.16, Phaser 3.90, Zod, Jest 30, and Playwright.
- Created modular directory layout, core TypeScript types, game constants, typed `GameEventBridge`, and Redux slices (`game`, `ui`, `settings`).
- Implemented Main Menu (New Game character registration, Continue, Settings, Credits) and `/game` container mounting a single Phaser 3 instance (`BootScene` -> `LocationScene`).
- Added LocalStorage `SettingsService`, static offline server (`scripts/serve.mjs`), service worker generator (`scripts/generate-sw.mjs`), unit tests, and initial project documentation.
