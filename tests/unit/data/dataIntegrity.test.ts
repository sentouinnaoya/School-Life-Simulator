import fs from 'node:fs';
import path from 'node:path';
import charactersData from '@/data/characters.json';
import schedulesData from '@/data/schedules.json';
import { getAllActivities } from '@/game/systems/ActivitySystem';
import { getAllDialogues, getDialogueScript } from '@/game/systems/DialogueSystem';
import { getAllEndings } from '@/game/systems/EndingSystem';
import { getAllEvents } from '@/game/systems/EventSystem';
import { getItemCatalog } from '@/game/systems/InventorySystem';
import { ALL_LOCATIONS } from '@/game/utils/spriteKeys';

const MAPS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'maps');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('Game data integrity & cross-references', () => {
  it('verifies every main character has sprite and all 4 anime portrait PNGs on disk', () => {
    expect(charactersData.main).toHaveLength(5);
    for (const c of charactersData.main) {
      const spritePath = path.join(PUBLIC_DIR, 'assets', 'characters', 'npcs', `${c.id}.png`);
      expect(fs.existsSync(spritePath)).toBe(true);
      for (const expr of ['neutral', 'happy', 'surprised', 'embarrassed']) {
        const portraitPath = path.join(PUBLIC_DIR, c.portraitBase.replace(/^\//, ''), `${expr}.png`);
        expect(fs.existsSync(portraitPath)).toBe(true);
      }
    }
  });

  it('verifies every item has a generated pixel-art icon on disk', () => {
    const items = getItemCatalog();
    expect(items.length).toBeGreaterThanOrEqual(6);
    for (const item of items) {
      const iconPath = path.join(PUBLIC_DIR, item.icon.replace(/^\//, ''));
      expect(fs.existsSync(iconPath)).toBe(true);
    }
  });

  it('verifies every event references an existing dialogue script and every map activityId exists', () => {
    const activities = new Set(getAllActivities().map((a) => a.id));
    for (const ev of getAllEvents()) {
      if (ev.dialogueId) {
        expect(getDialogueScript(ev.dialogueId)).toBeDefined();
      }
    }

    for (const loc of ALL_LOCATIONS) {
      const map = JSON.parse(fs.readFileSync(path.join(MAPS_DIR, `${loc}.json`), 'utf8')) as {
        layers: Array<{
          name: string;
          objects?: Array<{
            name: string;
            properties?: Array<{ name: string; value: string }>;
          }>;
        }>;
      };
      const ints = map.layers.find((l) => l.name === 'interactables')?.objects ?? [];
      for (const obj of ints) {
        const raw = obj.properties?.find((p) => p.name === 'activityIds')?.value;
        if (!raw) continue;
        for (const id of raw.split(',').filter(Boolean)) {
          expect(activities.has(id)).toBe(true);
        }
      }
    }
  });

  it('verifies every scheduled NPC spotId exists on its target map', () => {
    const spotsByLoc = new Map<string, Set<string>>();
    for (const loc of ALL_LOCATIONS) {
      const map = JSON.parse(fs.readFileSync(path.join(MAPS_DIR, `${loc}.json`), 'utf8')) as {
        layers: Array<{ name: string; objects?: Array<{ name: string }> }>;
      };
      const spots = map.layers.find((l) => l.name === 'npcSpots')?.objects ?? [];
      spotsByLoc.set(loc, new Set(spots.map((s) => s.name)));
    }

    for (const slots of Object.values(schedulesData.normal)) {
      for (const slot of slots) {
        if (slot.location === 'home') continue;
        expect(spotsByLoc.get(slot.location)?.has(slot.spotId)).toBe(true);
      }
    }

    expect(getAllDialogues().length).toBeGreaterThanOrEqual(25);
    expect(getAllEndings().length).toBeGreaterThanOrEqual(5);
  });
});
