# Architecture

## Layer Separation

School Life Simulator separates game rendering, simulation rules, and UI presentation:

1. **Phaser 3 (`src/game/scenes`, `src/game/entities`, `src/game/config`)** owns the 2D game world: maps, player and NPC movement, collision detection, camera following, proximity interaction detection, and the walking clock tick. Phaser never imports React or the Redux store.
2. **Pure Game Systems (`src/game/systems`)** implement deterministic, side-effect-free simulation rules (`(state, input) => newState`) for time, energy, friendship, academics, activities, dialogue, events, schedules, inventory, and endings.
3. **GameEventBridge (`src/game/bridge/GameEventBridge.ts`)** provides a strictly typed event bus between Phaser and the application controller.
4. **GameController (`src/services/game/GameController.ts`)** translates world bridge events and React user intents into pure system updates, Redux dispatches, world commands, autosaves, and SFX.
5. **Redux Toolkit (`src/store`)** holds synchronized UI/game snapshots so React HUD and panels subscribe to narrow selectors without per-frame re-renders.
6. **React UI (`src/components`, `src/app`)** renders the Main Menu, HUD, anime-portrait Dialogue Box, Activity Menu, Pause Menu, Inventory, Relationships, Status, Campus Map, Evening Screen, Settings, and Ending Screen.
7. **Persistence & Audio (`src/services/save`, `src/services/settings`, `src/services/audio`)** handle IndexedDB versioned saves, LocalStorage settings, and Web Audio procedural music/SFX.
