import type * as Phaser from 'phaser';
import type { Direction, PlayerAppearance } from '@/types/game';

export const ALL_LOCATIONS = [
  'entrance',
  'hallway',
  'classroom',
  'library',
  'cafeteria',
  'rooftop',
] as const;

export const ALL_NPC_KEYS = [
  'aiko',
  'yuki',
  'ren',
  'kaito',
  'sakura',
  'librarian',
  'cook',
  'classmate_a',
  'classmate_b',
] as const;

export function getPlayerSpriteKey(appearance: PlayerAppearance): string {
  return `player_${appearance.hairStyle}_${appearance.hairColor}_${appearance.uniform}`;
}

export function ensureCharacterAnimations(scene: Phaser.Scene, textureKey: string): void {
  const dirs: Array<{ dir: Direction; row: number }> = [
    { dir: 'down', row: 0 },
    { dir: 'left', row: 1 },
    { dir: 'right', row: 2 },
    { dir: 'up', row: 3 },
  ];

  for (const { dir, row } of dirs) {
    const start = row * 3;
    const walkKey = `${textureKey}_walk_${dir}`;
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: [
          { key: textureKey, frame: start + 1 },
          { key: textureKey, frame: start },
          { key: textureKey, frame: start + 2 },
          { key: textureKey, frame: start },
        ],
        frameRate: 7,
        repeat: -1,
      });
    }
    const idleKey = `${textureKey}_idle_${dir}`;
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [{ key: textureKey, frame: start }],
        frameRate: 1,
        repeat: 0,
      });
    }
  }
}
