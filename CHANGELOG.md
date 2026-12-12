# Changelog

## Phase 8 — Polish, Audio, Offline, and Testing

- Added original Web Audio API procedural soundtrack (`AudioService.ts`) with indoor/outdoor pentatonic BGM, 8 synthesized SFX cues (footsteps, door, interact, menu, notify, school chime), live volume buses, mute toggle, and tab-visibility auto-suspend.
- Upgraded Main Menu with scenic Sakura Academy SVG illustration and falling cherry blossom petals.
- Added comprehensive data cross-reference tests (`tests/unit/data/dataIntegrity.test.ts`), `GameController` integration tests (`tests/integration/gameController.test.ts`), and Playwright E2E tests (`tests/e2e/school-life.spec.ts`).
- Completed production static build (`out/`) with service worker offline caching (`out/sw.js`) and updated all 6 project documentation files.

## Phase 7 — Inventory and Persistence

- Generated 6 pixel-art 16×16 item icons and implemented `InventorySystem` (`addItem`, `removeItem`, `buyItemFromShop`, `consumeInventoryItem`).
- Built IndexedDB `SaveService` with strict Zod runtime validation, `v0 -> v1` save migration, autosave checkpoints, and corrupt/incompatible save error handling.
- Implemented Inventory grid, Cafeteria Shop, Relationships cards (with anime portraits and event checklists), Character Status, Campus Map, Save/Load, reusable Settings modal, and full Pause Menu.

## Phase 6 — Story and Events

- Implemented data-driven `EventSystem` with non-overlapping event queue, 8 main story events (First Day, First Classroom, Lunch, Study Session, Festival Prep Intro, Day 5 Midterm Quiz, Sports Showcase, Day 7 Sakura Festival Finale).
- Implemented `EndingSystem` calculating 5 endings (`Best Friends`, `Academic Excellence`, `Popular Student`, `Balanced School Life`, `Ordinary Week`) and `EndingScreen`.

## Phase 5 — Simulation Systems

- Added `EnergySystem`, `AcademicSystem`, `ActivitySystem`, and `src/data/activities.json` covering all school and evening activities.
- Built dedicated `GameHud`, `ActivityMenu`, and `EveningScreen` with Day rollover, energy restoration, daily ¥500 allowance, and 18:00 campus closing.

## Phase 4 — Interaction and Dialogue

- Built shared Condition/Effect DSL (`conditions.ts`, `effects.ts`), `TimeSystem`, `FriendshipSystem`, `DialogueSystem`, and `GameController`.
- Authored 30+ original dialogue scripts across all 5 main NPCs (including 15 personal story events), 4 background NPCs, and main story scenes.
- Built anime visual-novel `DialogueBox` with transparent portrait busts, expression swaps, typewriter speed control, keyboard/click choices, and gift giving.

## Phase 3 — Character System

- Added `characters.json`, configurable `schedules.json`, `ScheduleSystem`, 4-way grid A* pathfinder, and `NPCEntity` with floating `"!"` markers and collisions.
- Processed transparent anime visual-novel portrait cutouts for all 5 main NPCs.

## Phase 2 — Game World

- Built `PixelCanvas`, procedural school tileset (`school.png`), 24 player sprite sheets + 9 NPC sprite sheets, and 6 Tiled-format school maps (`entrance`, `hallway`, `classroom`, `library`, `cafeteria`, `rooftop`).
- Implemented `PlayerEntity`, `BootScene`, and `LocationScene` with smooth 4-way movement, collisions, integer camera zoom, and faded door transitions.

## Phase 1 — Project Foundation

- Initialized Next.js 16.5, React 19.3, TypeScript 5.9, Tailwind CSS 4.3, Redux Toolkit 2.16, Phaser 3.90, Zod, Jest 30, and Playwright.
- Created core types, constants, typed `GameEventBridge`, Redux slices, Main Menu, `/game` container, `SettingsService`, offline scripts, and initial docs.
