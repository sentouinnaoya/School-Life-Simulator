# School Life Simulator: Design

Source: *School Life Simulator – Game Design Visual Concept* (concept sheet).
Tagline: **Explore · Interact · Make Memories**
Format: original, browser-based, 2D top-down anime school-life RPG set at Sakura Academy.

> The concept sheet is a direction-setting reference, not a finished asset. Hex values below are estimated from the image. Build original sprites, maps, portraits, UI and audio; do not trace or copy it pixel for pixel.

---

## 1. Vision

A warm, calm school-life game. The player arrives for the first day, walks the campus, talks with classmates and a teacher, and builds friendships while managing energy and mood across school days.

**Pillars**
1. **Cozy atmosphere**: soft daylight, wood and cream interiors, cherry blossoms.
2. **Explore and interact**: walk rooms, press a key, get a conversation or an activity.
3. **Relationships first**: five characters with distinct personalities and growing bonds.
4. **Readable UI**: compact HUD, dark-blue panels over a bright world.

---

## 2. Concept sheet layout

| Region | Content |
|---|---|
| Header | Cherry-blossom logo mark, script-style title, tagline, "Game Design Visual Concept" pink tag, school building and trees in the top-right corner |
| Gameplay Screenshot (top-left) | Classroom scene with HUD |
| School Map (top-right) | Top-down campus map with labelled areas |
| Characters (bottom row) | Five cards with portrait, name tag, role and personality line |
| Footer | Row of trees and blossoms |

---

## 3. Visual direction

**Mood**: warm, welcoming, handcrafted, gently nostalgic.
**World style**: detailed pixel-art-influenced top-down tiles with soft lighting (sun shafts from windows, light and shadow on the wooden floor).
**Portraits**: expressive anime-style illustration with clean line work and soft cel shading.
**Decor motif**: pink cherry-blossom flowers and petals on cards, headers and the outdoor map.

### Color palette (approximate)

| Role | Name | Hex |
|---|---|---|
| Page and card background | Blossom blush | `#FDF1EE` |
| Card border, accents | Sakura pink | `#EE8FA3` |
| UI panels and name tags | Uniform navy | `#2B3652` |
| UI text on navy | Paper cream | `#FFF6EC` |
| Classroom floor | Honey wood | `#C89B62` |
| Chalkboard | Slate green | `#2F5D4A` |
| Energy bar fill | Leaf green | `#6FCF6A` |
| Foliage | Campus green | `#4F8F4A` |
| Hallway tile | Warm stone | `#E8DCC4` |

### Typography

| Use | Style |
|---|---|
| Game title | Dark-navy brush or script display face, large, slightly slanted |
| Tagline | Italic handwritten style, in pink-underlined header strip |
| Section labels (Gameplay Screenshot, School Map, Characters) | Rounded sans, bold, cream on navy pill |
| HUD and prompts | Rounded sans, medium weight, high contrast |
| Character role and traits | Rounded sans for role, small italic for personality line |

Rule: no heavy gradients or glows. Panels are flat navy with rounded corners and cream text.

---

## 4. Gameplay screen

### Scene
Classroom, top-down 3/4 view. Elements: wooden floor, rows of desks and chairs, teacher's desk, blackboard reading **"Dream Big!"** with a small smile doodle, wall clock, bulletin board, bookshelf, potted plants, tall windows on the left casting light, and a sliding door on the right leading to the hallway.

### Characters in scene
- Player (dark hair, uniform) walking toward a female NPC.
- NPC (brown hair) shows a speech bubble with an **!** when interaction is available.
- Seated classmates at desks.

### HUD

| Element | Position | Detail |
|---|---|---|
| Day and time | Top-left | Sun icon, "DAY 1  08:30", navy pill with rounded corners |
| Energy | Top-right | Lightning icon, "ENERGY: 85", green bar on navy panel with gold outline |
| Interaction prompt | Bottom-center | "Press E to interact", dark translucent pill |
| Interaction marker | Above NPC | White speech bubble with **!** |

Planned additions from the brief: player name, happiness, current location.

### Controls
- Move: **WASD** or arrow keys
- Interact: **E**
- Camera follows the player; collisions keep movement inside the school.

---

## 5. School map

Top-down campus map in the same pixel-art style, surrounded by trees, cherry blossoms and a road with gates at the bottom.

| Area | Position on map | Purpose | Visual elements |
|---|---|---|---|
| Rooftop | Top | Relax, talk, unlock special conversations | Benches, fence, vending machine, rooftop door |
| Library | Left | Study, read, discover information | Bookshelves, study desks |
| Classroom | Right | Attend lessons, meet classmates | Desks, blackboard, teacher's desk |
| Hallway | Center | Connects areas, chance encounters | Corridors, doors, lockers |
| Cafeteria | Lower left | Eat, meet classmates, recover energy | Food counter, tables, chairs |
| Entrance | Bottom center | Arrival and departure | Steps, gate, paths |

Map labels use small navy rounded tags with cream text.

---

## 6. Characters

All five cards share one layout: soft pink card, blossom accent in the top-right, half-body portrait on the left, navy name tag, role, and a short italic personality line.

| Name | Role | Personality | Look |
|---|---|---|---|
| **Aiko Tanaka** | Responsible class representative | Kind, diligent, helpful | Long straight dark hair with bangs, navy blazer, red bow, gentle smile |
| **Yuki Nakamura** | Energetic childhood friend | Bright, cheerful, friendly | Short wavy light-brown hair, navy blazer, red bow, winking with a peace sign |
| **Ren Sato** | Quiet student | Thoughtful, observant | Messy dark hair, navy blazer, dark tie, holding a book |
| **Kaito Suzuki** | Athletic student | Active, confident, encouraging | Spiky brown hair, white and navy track jacket, big grin |
| **Ms. Sakura** | Supportive teacher | Patient, kind, wise | Brown hair in a low bun, brown blazer, cream blouse, warm smile |

**School uniform**: navy blazer with white shirt; girls wear a red bow, boys a dark tie. Sports wear is a navy and white track jacket.

### Sprite requirements
- Idle and four-direction walking animation for every character
- Consistent proportions across all five (slightly chibi, large head)
- Portrait set per character with at least: neutral, happy, surprised, embarrassed
- Speech-bubble marker for "can interact"

---

## 7. UI components

| Component | Spec |
|---|---|
| Pill label | Navy fill, cream text, 8 to 12 px radius, optional leading icon |
| HUD panel | Navy fill, rounded, thin gold or pink outline for key stats |
| Stat bar | Dark track, green fill (energy), pink fill (happiness) |
| Prompt | Dark translucent pill, centered near the bottom |
| Dialogue box | Navy panel, speaker name tag in pink, portrait on the side, readable body text, clearly separated choice buttons |
| Pause menu | Opens panels for inventory, relationships, status, save/load, settings |
| Card (characters) | Blush fill, pink border, rounded corners, blossom accent |

---

## 8. Systems summary

- **Time**: clock advances with movement and actions; each day runs from morning to after school.
- **Energy and happiness**: drained by activity, restored by eating, resting and good conversations.
- **Relationships**: choices in dialogue raise or lower each character's bond; thresholds unlock scenes.
- **Activities by place**: study in the library, eat in the cafeteria, relax on the rooftop, attend class, chat in the hallway.

---

## 9. Technical alignment

- **Phaser 3**: world, movement, collisions, camera, world interactions.
- **React**: HUD, menus, dialogue, inventory, relationships, settings.
- **Event bridge** between the two layers.
- **Storage**: IndexedDB for saves, LocalStorage for light settings.
- **Scope**: offline, single-player, browser-based MVP.

---

## 10. Asset and licensing rules

- Original art, audio and writing only, or assets whose licenses allow the intended use.
- Keep `ASSET_LICENSES.md` with source, author, license and attribution for every external asset.
- No copyrighted anime characters, screenshots, maps, dialogue, music, logos or branding.

---

## 11. MVP checklist

- [ ] Player movement and collisions
- [ ] Six areas with transitions
- [ ] HUD: day, time, energy, happiness, location, prompt
- [ ] Five characters with sprites, portraits and dialogue
- [ ] Relationship tracking and panel
- [ ] Activities per location
- [ ] Day cycle with morning start and end-of-day
- [ ] Save and load
- [ ] Original art and audio pass
