import fs from 'node:fs';
import path from 'node:path';
import { ALL_LOCATIONS } from '@/game/utils/spriteKeys';

interface TiledObj {
  name: string;
  x: number;
  y: number;
  properties?: Array<{ name: string; value: string | number | boolean }>;
}

interface TiledLayer {
  name: string;
  type: string;
  data?: number[];
  objects?: TiledObj[];
}

interface TiledMap {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
  tilesets: Array<{ tiles?: Array<{ id: number; properties?: Array<{ name: string; value: boolean }> }> }>;
}

const MAPS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'maps');

function loadMap(loc: string): TiledMap {
  return JSON.parse(fs.readFileSync(path.join(MAPS_DIR, `${loc}.json`), 'utf8')) as TiledMap;
}

describe('Generated Tiled school maps', () => {
  const maps = Object.fromEntries(ALL_LOCATIONS.map((loc) => [loc, loadMap(loc)]));

  it('contains all 6 school locations with required tile and object layers', () => {
    for (const loc of ALL_LOCATIONS) {
      const m = maps[loc]!;
      const names = m.layers.map((l) => l.name);
      expect(names).toEqual(
        expect.arrayContaining([
          'ground',
          'walls',
          'decor',
          'above',
          'spawns',
          'doors',
          'interactables',
          'npcSpots',
        ]),
      );
    }
  });

  it('every door resolves to an existing target location and non-colliding spawn point', () => {
    for (const loc of ALL_LOCATIONS) {
      const m = maps[loc]!;
      const doors = m.layers.find((l) => l.name === 'doors')?.objects ?? [];
      expect(doors.length).toBeGreaterThan(0);

      for (const door of doors) {
        const targetLoc = door.properties?.find((p) => p.name === 'targetLocation')?.value as string;
        const targetSpawn = door.properties?.find((p) => p.name === 'targetSpawn')?.value as string;
        const targetMap = maps[targetLoc];
        expect(targetMap).toBeDefined();

        const spawns = targetMap!.layers.find((l) => l.name === 'spawns')?.objects ?? [];
        const spawn = spawns.find((s) => s.name === targetSpawn);
        expect(spawn).toBeDefined();

        // Ensure spawn tile does not collide
        const colliding = new Set(
          (targetMap!.tilesets[0]?.tiles ?? [])
            .filter((t) => t.properties?.some((p) => p.name === 'collides' && p.value))
            .map((t) => t.id + 1),
        );
        const tx = Math.floor(spawn!.x / targetMap!.tilewidth);
        const ty = Math.floor(spawn!.y / targetMap!.tileheight);
        const idx = ty * targetMap!.width + tx;
        const wallGid = targetMap!.layers.find((l) => l.name === 'walls')?.data?.[idx] ?? 0;
        const decorGid = targetMap!.layers.find((l) => l.name === 'decor')?.data?.[idx] ?? 0;

        expect(colliding.has(wallGid)).toBe(false);
        expect(colliding.has(decorGid)).toBe(false);
      }
    }
  });
});
