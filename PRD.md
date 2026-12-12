I recommend building School Life Simulator as an original, offline, 2D anime-style school-life RPG that runs directly in a web browser.

The document below is structured as a complete implementation specification that you can give to an AI coding agent such as OpenCode or Codex.

It defines the game concept, gameplay, systems, characters, UI, architecture, technical stack, development phases, and acceptance criteria. The scope is designed for a solo developer, without requiring a paid backend or external AI service.
School Life Simulator — Complete Game Development Specification

Implementation-ready specification
Browser game
Offline single-player
2D anime RPG

Document version 1.0 · November 25, 2026

SCHOOL LIFE SIMULATOR
Product Requirements Document (PRD) & Technical Implementation Specification
Version: 1.0
Date: November 25, 2026
Project Type: Browser-Based 2D Anime School-Life RPG
Game Mode: Offline Single-Player
Perspective: Top-Down 2D Exploration
Target Platform: Desktop Web Browser
Development Scope: Solo Developer / AI Coding Agent

1. Project Overview
1.1 Introduction
School Life Simulator is an original 2D anime-style school-life simulation game in which players experience everyday Japanese high school life through an interactive virtual world.

Players take the role of a new student attending a Japanese high school. They can explore the school, attend classes, interact with classmates and teachers, participate in school activities, develop friendships, and experience different story events.

The game focuses on freedom of exploration, character relationships, daily activities, and decision-based storytelling.

Unlike traditional visual novels, players can physically move their characters around the school environment and interact with objects and NPCs.
1.2 Game Vision
Create an enjoyable anime-inspired school-life experience where players can:
- Explore an interactive school environment.
- Experience a simulated school routine.
- Meet interesting characters.
- Develop friendships.
- Participate in school activities.
- Make meaningful decisions.
- Discover hidden events and stories.
- Experience different endings.
1.3 Core Design Philosophy
The game should prioritize:
1. Exploration over linear storytelling.
2. Character interaction over combat.
3. Player freedom over forced missions.
4. Meaningful choices over repetitive dialogue.
5. Immersive environments over complicated graphics.
6. Replayability through different relationships and endings.

2. Project Scope
2.1 MVP Scope
The initial release should include:
- One playable student character.
- One school environment.
- Four accessible school locations.
- Five original NPC characters.
- Basic player movement.
- NPC interaction and dialogue.
- Day and time progression.
- Friendship and relationship systems.
- Academic performance.
- School activities.
- Basic inventory.
- Daily events.
- Multiple endings.
- Save and load functionality.
2.2 Out of Scope for Version 1
The following features should not be implemented in the initial release:
- Online multiplayer.
- MMORPG functionality.
- Online account registration.
- Real-time player-to-player chat.
- Large open-world city exploration.
- Advanced 3D graphics.
- AI-powered external NPC APIs.
- Online payments.
- Complicated relationship or dating systems.
- Mobile application development.
These features may be considered in future versions.

3. Target Audience
The game is intended for:
- Anime fans.
- School-life simulation fans.
- Casual browser-game players.
- Players who enjoy character interactions.
- Players who enjoy exploration and storytelling.
- Players who prefer offline single-player games.
The game should be accessible to players without requiring gaming experience.

4. Game World and Environment
4.1 Setting
The game takes place in a fictional Japanese high school named:

Sakura Academy (さくら学園)

The academy is located in a peaceful Japanese town.

The school contains classrooms, hallways, a library, a cafeteria, and a rooftop.

The visual atmosphere should resemble a peaceful anime school environment.
4.2 School Locations
A. Classroom
Purpose:
- Attend lessons.
- Interact with classmates.
- Complete academic activities.
- Participate in classroom events.
Interactive objects:
- Student desks.
- Blackboard.
- Teacher's desk.
- Bookshelves.
- Windows.
- Classroom door.
B. School Rooftop
Purpose:
- Relax.
- Talk with friends.
- Unlock special conversations.
- Discover character-specific events.
Interactive objects:
- Benches.
- Vending machine.
- Rooftop entrance.
- Fence.
C. Library
Purpose:
- Study.
- Read books.
- Improve academic performance.
- Discover hidden information.
Interactive objects:
- Bookshelves.
- Study desks.
- Reading materials.
- Librarian NPC.
D. Cafeteria
Purpose:
- Eat lunch.
- Purchase food.
- Interact with classmates.
- Recover energy.
Interactive objects:
- Food counter.
- Tables.
- Chairs.
- Vending machine.
E. Hallways
Purpose:
- Connect school locations.
- Meet NPCs.
- Discover random conversations.
- Encounter daily events.
F. School Entrance
Purpose:
- Enter and leave school.
- Start and finish daily activities.
- Trigger arrival and departure events.
MVP requirement: The four main interactive locations are Classroom, Rooftop, Library, and Cafeteria. Hallways and the entrance should connect them into a navigable school map.

5. Player Character System
5.1 Player Character
The player controls one original anime student.

Default character:
- Name: Haruki
- Age: 16
- Role: New student
- School: Sakura Academy
- Class: Year 2, Class A
The player should be able to change their character name.
5.2 Character Attributes
Attribute	Description
Energy	Determines available activities
Happiness	Represents emotional condition
Knowledge	Represents academic development
Reputation	Represents school reputation
Friendship	Represents relationships with NPCsThese attributes should influence available activities and certain story events.
5.3 Character Appearance
MVP customization:
- Choose from a small selection of hairstyles.
- Choose from several hair colors.
- Select a uniform appearance.
- Choose a character portrait.
Do not implement a complicated character creator initially.

6. NPC Character System
6.1 Main NPC Characters
Create five original NPC characters.
Character 1: Aiko Tanaka
Role: Class Representative

Personality:
- Responsible.
- Intelligent.
- Organized.
- Helpful.
Activities:
- Attends classes.
- Studies in the library.
- Organizes school activities.
Character events:
- Study together.
- Help organize a school event.
- Discover her personal ambitions.
Character 2: Yuki Nakamura
Role: Childhood Friend

Personality:
- Friendly.
- Energetic.
- Playful.
- Social.
Activities:
- Talks with classmates.
- Visits the cafeteria.
- Spends time on the rooftop.
Character events:
- Lunch together.
- Participate in school activities.
- Help with personal problems.
Character 3: Ren Sato
Role: Quiet Student

Personality:
- Introverted.
- Observant.
- Intelligent.
- Mysterious.
Activities:
- Studies in the library.
- Reads books.
- Spends time alone.
Character events:
- Discover hidden interests.
- Help with a difficult assignment.
- Unlock a personal story.
Character 4: Kaito Suzuki
Role: Sports Student

Personality:
- Competitive.
- Energetic.
- Confident.
- Friendly.
Activities:
- Visits school sports facilities.
- Talks about sports.
- Participates in school events.
Character events:
- Training challenges.
- Sports competitions.
- Friendship events.
Character 5: Ms. Sakura
Role: Teacher

Personality:
- Supportive.
- Professional.
- Patient.
- Responsible.
Activities:
- Teaches classes.
- Monitors students.
- Provides guidance.
Character events:
- Academic guidance.
- Special assignments.
- School event preparation.
6.2 NPC Behavior
NPCs should have simulated daily routines.

Example:
Time	Aiko	Yuki	Ren	Kaito
07:00	Arriving	Arriving	Arriving	Arriving
08:00	Classroom	Classroom	Classroom	Classroom
10:00	Classroom	Classroom	Library	Classroom
12:00	Cafeteria	Cafeteria	Library	Cafeteria
13:00	Classroom	Classroom	Classroom	Classroom
15:00	Classroom	Rooftop	Library	Sports area
16:00	Leaving	Leaving	Leaving	LeavingThese schedules are examples and should be configurable.

NPCs should move between predefined positions and locations according to the simulated clock.

NPCs do not need advanced machine learning. Use deterministic schedules, state machines, and simple behavior rules.

7. Core Gameplay Systems
7.1 Player Movement
The game uses top-down 2D movement.

Controls:
Input	Action
W / Arrow Up	Move up
S / Arrow Down	Move down
A / Arrow Left	Move left
D / Arrow Right	Move right
E	Interact
ESC	Pause menu
I	Open inventoryRequirements:
- Smooth movement.
- Collision detection.
- Map boundaries.
- NPC collision.
- Object collision.
- Character animation.
- Camera following the player.
Movement should support keyboard input initially.
7.2 Interaction System
Players can interact with:
- NPCs.
- Doors.
- Desks.
- Bookshelves.
- Food counters.
- Vending machines.
- Benches.
- Other environmental objects.
When an interactive object is nearby, display an interaction prompt.

Example:

Press E to talk to Aiko.

The interaction system should use reusable interaction components rather than implementing separate logic for every object.
7.3 Dialogue System
Dialogue is one of the most important gameplay systems.

Requirements:
- NPC name display.
- Character portrait.
- Dialogue text.
- Multiple dialogue choices.
- Next dialogue button.
- Conditional dialogue.
- Story flags.
- Relationship changes.
Example:

NPC: Aiko

"Good morning! Are you ready for today's classes?"

Choices:
1. "Yes, let's go!"
2. "I'm still sleepy."
3. "Have you studied for the exam?"
Each choice may produce different dialogue and relationship changes.

Dialogue should be stored in structured data files instead of hardcoding all conversations inside UI components.
7.4 Friendship System
Each major NPC has an individual friendship score.

Friendship range: 0–100.

Example relationship levels:
Score	Relationship
0–19	Stranger
20–39	Acquaintance
40–59	Friend
60–79	Close Friend
80–100	Best FriendFriendship can increase through:
- Talking with NPCs.
- Choosing appropriate dialogue.
- Participating in activities.
- Helping NPCs.
- Completing character events.
Friendship may decrease through certain negative choices.

High friendship unlocks:
- Special conversations.
- Character events.
- New activities.
- Character-specific story content.
7.5 Time and Day System
The game follows a simulated school timetable.

Example daily schedule:
Time	Activity
07:00	School arrival
08:00	Morning classes
10:00	Break time
10:30	Classes
12:00	Lunch
13:00	Afternoon classes
15:00	Club and free activities
16:00	School ends
18:00	Evening
22:00	SleepRequirements:
- Display current day.
- Display current time.
- Display current period.
- Advance time through activities.
- Trigger scheduled events.
- Allow players to sleep and begin the next day.
Use a controlled game clock rather than relying on real-world time.
7.6 Energy System
Energy determines how many activities a player can perform.

Example:

Maximum energy: 100.

Actions consume energy:
Activity	Energy Cost
Attend class	10
Study	15
Participate in sports	20
Explore	5
Social activity	10Energy recovery:
- Eating food.
- Resting.
- Sleeping.
When energy becomes too low, certain activities become unavailable.
7.7 Academic System
The player can improve academic performance.

Academic activities:
- Attend classes.
- Study in the library.
- Complete assignments.
- Participate in academic challenges.
Academic performance should affect:
- Exam results.
- Teacher interactions.
- Certain story events.
- Academic achievements.
Example academic levels:
- Beginner.
- Average.
- Good.
- Excellent.
7.8 Activity System
Implement several daily activities.

MVP activities:
1. Attend class.
2. Study.
3. Talk with classmates.
4. Eat lunch.
5. Read books.
6. Rest.
7. Participate in school activities.
Every activity should have configurable:
- Duration.
- Energy cost.
- Rewards.
- Requirements.
- Possible events.
7.9 Inventory System
Players can collect and use simple items.

Example items:
Item	Effect
Sandwich	Recover energy
Milk	Recover a small amount of energy
Textbook	Supports studying
Notebook	Assignment item
Gift	Can be given to NPCsRequirements:
- Item icon.
- Item name.
- Description.
- Quantity.
- Item type.
- Use action.
Use a simple grid-based inventory.
7.10 Event System
Events are triggered by:
- Specific days.
- Specific times.
- NPC relationships.
- Academic performance.
- Player decisions.
- Story progression.
MVP events:
- First day at school.
- First classroom interaction.
- Lunch with a classmate.
- Study session.
- School festival preparation.
- Sports activity.
- Final school event.
Events should be data-driven and reusable.

8. Story and Ending System
8.1 Main Story
The player begins their first week at Sakura Academy.

During the week, they meet classmates, participate in school activities, and build relationships.

The main objective is to experience school life and prepare for the school's first major social event.

The story should not force the player into a single path.

Players can decide how they spend their time.
8.2 Main Objectives
- Become familiar with Sakura Academy.
- Meet the main characters.
- Participate in school activities.
- Improve academic performance.
- Develop friendships.
- Participate in the final school event.
8.3 Multiple Endings
Implement at least four endings.
Ending 1: Academic Excellence
Requirements:
- High academic performance.
- Consistent class attendance.
- Completion of academic activities.
Ending 2: Popular Student
Requirements:
- High reputation.
- Good relationships with several NPCs.
- Participation in school events.
Ending 3: Best Friends
Requirements:
- High friendship with a selected NPC.
- Completion of their personal story events.
Ending 4: Balanced School Life
Requirements:
- Good academic performance.
- Positive friendships.
- Participation in multiple activities.
Endings should be calculated using player statistics and story flags.

9. User Interface and User Experience
9.1 Main Menu
Main menu options:
- New Game.
- Continue.
- Settings.
- Credits.
9.2 In-Game HUD
Display:
- Player name.
- Current day.
- Current time.
- Energy.
- Happiness.
- Current location.
- Interaction prompts.
9.3 Pause Menu
Options:
- Resume.
- Inventory.
- Relationships.
- Character status.
- Save Game.
- Settings.
- Main Menu.
9.4 Relationship Screen
Display:
- NPC portraits.
- NPC names.
- Friendship levels.
- Relationship descriptions.
- Unlocked character events.
9.5 Settings
Allow players to configure:
- Master volume.
- Music volume.
- Sound effects volume.
- Text speed.
- Fullscreen mode.
- Control instructions.

10. Visual and Audio Design
10.1 Art Direction
The game should have an original Japanese anime-inspired visual identity.

Recommended visual style:
- 2D top-down environment.
- Anime-style character portraits.
- Pixel-art or illustrated character sprites.
- Japanese school architecture.
- Warm environmental lighting.
- Soft colors.
- Seasonal environmental details.
The game should look like a carefully designed indie anime game rather than a generic AI-generated interface.
10.2 Art Assets
Required assets:

Player
- Idle animation.
- Walking animations in four directions.
- Character portrait.
NPCs
- Character sprites.
- Character portraits.
- Basic movement animations.
- Optional emotional expressions.
Environment
- Classroom tileset.
- Hallway tileset.
- Library tileset.
- Cafeteria tileset.
- Rooftop tileset.
- School entrance tileset.
UI
- Dialogue box.
- Character portraits.
- Inventory icons.
- Status icons.
- Main menu background.
- Buttons and panels.
10.3 Audio
Required audio:
- Background school music.
- Classroom ambience.
- Footsteps.
- Door sounds.
- Interaction sounds.
- Menu sounds.
- Notification sounds.
Music should be original, public-domain, or properly licensed.

Players must be able to disable audio.

11. Technical Architecture
11.1 Technology Stack
Frontend
Technology	Responsibility
Next.js	Application framework and page structure
React	UI components
TypeScript	Type safety and game logic
Tailwind CSS	UI styling
Redux Toolkit	Shared application state when neededGame Engine
Technology	Responsibility
Phaser 3	2D game rendering and gameplay
Arcade Physics	Basic collision and movement
Phaser Camera	Camera following
Phaser Animation	Character animations
Tiled Map Editor	Creating school mapsStorage
Technology	Responsibility
LocalStorage	Basic game settings and lightweight preferences
IndexedDB	Persistent save-game dataNo backend or external database is required for the MVP.
Testing
Technology	Responsibility
Jest	Unit testing
React Testing Library	UI testing
Playwright	Browser-based end-to-end testing11.2 Application Architecture
Use a modular architecture.

Separate:
- React UI.
- Phaser game engine.
- Game systems.
- Game data.
- Persistence.
- Shared types.
React should not directly manage every game-world update.

Phaser should handle:
- Player movement.
- NPC movement.
- Collision detection.
- Map rendering.
- Game clock updates.
- World interactions.
React should handle:
- Main menu.
- Settings.
- Dialogue interface.
- Inventory interface.
- Relationship interface.
- Pause menu.
- HUD presentation.
Communication between React and Phaser should happen through a controlled game event bridge.
11.3 Suggested Project Structure
school-life-simulator/
│
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   │   ├── player/
│   │   │   └── npcs/
│   │   ├── maps/
│   │   ├── tilesets/
│   │   ├── backgrounds/
│   │   ├── audio/
│   │   ├── ui/
│   │   └── items/
│   │
│   └── data/
│       ├── characters/
│       ├── dialogue/
│       ├── events/
│       ├── items/
│       ├── schedules/
│       └── activities/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── game/
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── menu/
│   │   ├── hud/
│   │   ├── dialogue/
│   │   ├── inventory/
│   │   ├── relationships/
│   │   ├── settings/
│   │   └── common/
│   │
│   ├── game/
│   │   ├── config/
│   │   ├── scenes/
│   │   ├── entities/
│   │   │   ├── Player.ts
│   │   │   └── NPC.ts
│   │   ├── systems/
│   │   │   ├── MovementSystem.ts
│   │   │   ├── InteractionSystem.ts
│   │   │   ├── DialogueSystem.ts
│   │   │   ├── FriendshipSystem.ts
│   │   │   ├── TimeSystem.ts
│   │   │   ├── EnergySystem.ts
│   │   │   ├── ScheduleSystem.ts
│   │   │   ├── ActivitySystem.ts
│   │   │   └── EventSystem.ts
│   │   └── bridge/
│   │       └── GameEventBridge.ts
│   │
│   ├── store/
│   ├── hooks/
│   ├── services/
│   │   ├── save/
│   │   └── game/
│   ├── types/
│   ├── utils/
│   └── constants/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/
├── package.json
├── tsconfig.json
└── README.md
The structure can be adjusted during implementation, but responsibilities must remain separated.

12. Data Models
Define TypeScript interfaces for the main game entities.
12.1 Player
interface Player {
  id: string;
  name: string;
  age: number;
  energy: number;
  happiness: number;
  knowledge: number;
  reputation: number;
  currentLocation: string;
  position: {
    x: number;
    y: number;
  };
}
12.2 NPC
interface NPC {
  id: string;
  name: string;
  role: string;
  personality: string[];
  friendship: number;
  currentLocation: string;
  scheduleId: string;
  position: {
    x: number;
    y: number;
  };
}
12.3 Game Time
interface GameTime {
  day: number;
  hour: number;
  minute: number;
  period: string;
}
12.4 Inventory Item
interface InventoryItem {
  id: string;
  name: string;
  description: string;
  type: string;
  quantity: number;
}
12.5 Game Save
interface GameSave {
  version: number;
  player: Player;
  gameTime: GameTime;
  npcs: NPC[];
  inventory: InventoryItem[];
  completedEvents: string[];
  storyFlags: Record<string, boolean>;
  unlockedEndings: string[];
  currentLocation: string;
}
All save data must be validated before loading.

13. Save and Load System
The game must support offline persistence.

Requirements:
- Save game manually.
- Automatically save at important checkpoints.
- Continue from previous progress.
- Preserve NPC friendship scores.
- Preserve completed events.
- Preserve player attributes.
- Preserve inventory.
- Preserve current day and time.
Use IndexedDB for the main save data.

Use LocalStorage for lightweight settings.

Implement save versioning so future updates can migrate older save files.

Provide a clear error message if save data is corrupted or incompatible.

14. Performance and Compatibility
Target:
- Desktop Chrome.
- Microsoft Edge.
- Firefox.
- Other modern browsers supporting the required web APIs.
Performance requirements:
- Target 60 FPS on reasonably capable desktop computers.
- Avoid unnecessary React re-renders during gameplay.
- Optimize sprite sizes and textures.
- Load assets efficiently.
- Avoid excessive object creation in update loops.
- Keep game systems modular.
- Handle window resizing.
- Pause or handle game updates appropriately when the browser tab becomes inactive.
The game should not require an internet connection after its initial assets and application files have loaded.

15. Security and Legal Requirements
The game must use original or legally licensed materials.

Requirements:
1. Do not copy characters from existing anime franchises.
2. Do not use copyrighted anime screenshots or backgrounds without permission.
3. Do not copy existing game maps, dialogue, music, or sound effects.
4. Create original character designs.
5. Use properly licensed assets or self-created assets.
6. Respect asset licenses and attribution requirements.
7. Do not redistribute third-party assets outside their license terms.
8. Do not use unauthorized anime music.
9. Avoid using protected franchise names, logos, and branding.
10. Keep all third-party dependencies under their respective licenses.
The game may be inspired by general Japanese anime school-life conventions, but its characters, story, dialogue, world, artwork, and branding must be independently created.

16. Development Roadmap
Development must follow incremental implementation.
Phase 1 — Project Foundation
Tasks:
- Initialize Next.js.
- Configure TypeScript.
- Install Phaser.
- Configure Tailwind CSS.
- Set up the project structure.
- Create the main menu.
- Create the game container.
- Initialize the Phaser game instance.
Deliverable: A working browser application with a functional main menu and game scene.
Phase 2 — Game World
Tasks:
- Create the school tileset.
- Build the school map.
- Implement camera movement.
- Implement player movement.
- Add collision detection.
- Create location transitions.
- Add environmental objects.
Deliverable: The player can explore the school.
Phase 3 — Character System
Tasks:
- Create player character.
- Add character animations.
- Create five NPCs.
- Implement NPC movement.
- Implement NPC schedules.
- Add character portraits.
Deliverable: The school contains interactive characters.
Phase 4 — Interaction and Dialogue
Tasks:
- Implement interaction detection.
- Add dialogue UI.
- Create dialogue data.
- Implement dialogue choices.
- Add conditional conversations.
- Connect dialogue choices to game events.
Deliverable: Players can interact with NPCs and make decisions.
Phase 5 — Simulation Systems
Tasks:
- Implement game clock.
- Implement day progression.
- Implement energy.
- Implement academic performance.
- Implement friendship.
- Implement NPC schedules.
- Implement activities.
Deliverable: The game behaves like a school-life simulation.
Phase 6 — Story and Events
Tasks:
- Implement daily events.
- Add character-specific events.
- Implement story flags.
- Add school festival preparation.
- Add final event.
- Implement multiple endings.
Deliverable: The first playable story experience is complete.
Phase 7 — Inventory and Persistence
Tasks:
- Implement inventory.
- Add item interactions.
- Implement save functionality.
- Implement load functionality.
- Add automatic checkpoints.
- Add save versioning.
Deliverable: Player progress can be preserved.
Phase 8 — Polish and Testing
Tasks:
- Add background music.
- Add sound effects.
- Improve animations.
- Improve UI.
- Optimize performance.
- Test game systems.
- Test browser compatibility.
- Fix bugs.
Deliverable: Release-ready MVP.

17. Testing Requirements
Unit Testing
Test:
- Player attribute calculations.
- Friendship changes.
- Energy consumption.
- Time progression.
- Activity rewards.
- Event conditions.
- Ending calculations.
- Inventory operations.
- Save data validation.
Integration Testing
Test:
- Dialogue choices updating friendship.
- Activities advancing game time.
- NPC schedules updating positions.
- Events triggering under correct conditions.
- Inventory interactions affecting player attributes.
- Saving and loading preserving game state.
End-to-End Testing
Test:
- Starting a new game.
- Moving around the school.
- Interacting with an NPC.
- Completing an activity.
- Advancing to the next day.
- Saving and reloading.
- Completing the main story.
- Unlocking an ending.

18. Acceptance Criteria
The MVP is considered complete when:
- [ ] The game launches successfully in a browser.
- [ ] The main menu works.
- [ ] A new game can be started.
- [ ] The player can move in four directions.
- [ ] Collision detection works.
- [ ] The school environment is explorable.
- [ ] The four main locations are accessible.
- [ ] Five NPC characters are implemented.
- [ ] NPCs follow their schedules.
- [ ] The interaction system works.
- [ ] Dialogue choices work.
- [ ] Friendship scores update correctly.
- [ ] The game clock advances correctly.
- [ ] Activities consume and restore energy.
- [ ] Academic performance updates correctly.
- [ ] Inventory functions correctly.
- [ ] Story events trigger correctly.
- [ ] Multiple endings are available.
- [ ] Save and load work correctly.
- [ ] The game can be played offline after initial loading.
- [ ] No critical gameplay bugs remain.

19. Future Enhancements
These are optional features for future releases, not MVP requirements.
Version 2 — Expanded School Life
- Additional school locations.
- More NPC characters.
- More character storylines.
- School clubs.
- Sports competitions.
- More school events.
- Additional outfits.
- Seasonal environments.
Version 3 — Deeper Simulation
- More complex NPC schedules.
- NPC-to-NPC relationships.
- Dynamic school events.
- NPC memory of player decisions.
- More daily activities.
- More detailed academic systems.
- Additional story paths.
Version 4 — Advanced Gameplay
- Expand beyond the school.
- Explore the surrounding town.
- Add additional chapters.
- Add more character customization.
- Add optional challenge modes.
- Add a larger school-life calendar.

20. AI Coding Agent Implementation Instructions
The AI coding agent must follow these instructions throughout development.
20.1 General Rules
1. Read and understand this complete document before implementation.
2. Do not attempt to implement every feature in one step.
3. Follow the development roadmap sequentially.
4. Use TypeScript strictly.
5. Maintain modular architecture.
6. Avoid unnecessary dependencies.
7. Do not implement a backend unless a genuine requirement emerges.
8. Do not introduce online functionality into the offline MVP.
9. Do not use placeholder functionality while claiming a feature is complete.
10. Write maintainable and reusable code.
20.2 Game Engine and UI Separation
- Phaser owns the game world.
- React owns application UI.
- Phaser handles player and NPC movement.
- React handles menus and interface screens.
- Use a controlled event bridge between Phaser and React.
- Avoid creating multiple Phaser instances during navigation.
- Clean up game instances and event listeners appropriately.
20.3 Asset Instructions
- Use original anime-inspired characters.
- Use original school environments.
- Do not copy copyrighted anime characters.
- Do not use unlicensed assets.
- Keep asset naming consistent.
- Organize assets by category.
- Maintain consistent sprite dimensions and animation conventions.
- If final artwork is unavailable, use clearly identified temporary placeholder assets and document replacement requirements.
20.4 Implementation Workflow
For each development phase:
1. Inspect the existing project.
2. Identify the required implementation tasks.
3. Create or update the relevant files.
4. Implement the functionality.
5. Run TypeScript checks.
6. Run linting.
7. Run relevant tests.
8. Fix implementation errors.
9. Update documentation.
10. Report completed tasks and remaining work.
Do not proceed to the next major phase while critical errors remain.
20.5 Documentation
Maintain:
- README.md
- DEVELOPMENT.md
- ARCHITECTURE.md
- GAME_SYSTEMS.md
- ASSET_LICENSES.md
- CHANGELOG.md
The README must explain installation, development, and production build commands.
20.6 Final Delivery
The completed project must include:
- Complete source code.
- Functional browser game.
- Original or legally licensed game assets.
- Working game systems.
- Save/load functionality.
- Automated tests.
- Setup documentation.
- Build instructions.
The final application must run locally without requiring paid services or external API subscriptions.

21. Final Project Definition
School Life Simulator is an offline, browser-based, 2D anime school-life RPG.

Players control an original anime student at Sakura Academy, explore the school, interact with classmates and teachers, attend classes, participate in activities, develop friendships, make decisions, and unlock multiple endings.

The first release focuses on a small but complete school environment and a meaningful seven-day school-life experience.

The primary objective is not to create a massive game. It is to deliver a polished, enjoyable, interactive school-life simulation with a strong foundation for future expansion.

MVP priority: Functional gameplay, interesting NPC interactions, meaningful player choices, and a complete playable story.

Implementation principle: Build a small complete game before expanding its world.