import * as Phaser from 'phaser';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { ALL_LOCATIONS, ALL_NPC_KEYS, getPlayerSpriteKey } from '@/game/utils/spriteKeys';
import type { LocationId, PlayerAppearance } from '@/types/game';

export interface PhaserInitData {
  bridge: GameEventBridge;
  initialLocation: LocationId;
  initialAppearance: PlayerAppearance;
}

export class BootScene extends Phaser.Scene {
  private initData!: PhaserInitData;

  constructor() {
    super({ key: 'BootScene' });
  }

  init(data: PhaserInitData): void {
    this.initData = data;
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#2B3652');
    const label = this.add
      .text(width / 2, height / 2 - 20, 'Loading Sakura Academy...', {
        fontFamily: 'sans-serif',
        fontSize: '18px',
        color: '#FFF6EC',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 16, 260, 12, 0x1b2236);
    const barFill = this.add
      .rectangle(width / 2 - 128, height / 2 + 16, 4, 8, 0xee8fa3)
      .setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, Math.round(256 * p));
    });
    this.load.once('complete', () => {
      label.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Tileset
    this.load.image('school_tiles', '/assets/tilesets/school.png');

    // All 6 Tiled JSON school maps
    for (const loc of ALL_LOCATIONS) {
      this.load.tilemapTiledJSON(`map_${loc}`, `/assets/maps/${loc}.json`);
    }

    // Active player spritesheet
    const playerKey = getPlayerSpriteKey(this.initData.initialAppearance);
    this.load.spritesheet(playerKey, `/assets/characters/player/${playerKey}.png`, {
      frameWidth: 16,
      frameHeight: 24,
    });

    // All NPC spritesheets
    for (const npc of ALL_NPC_KEYS) {
      this.load.spritesheet(`npc_${npc}`, `/assets/characters/npcs/${npc}.png`, {
        frameWidth: 16,
        frameHeight: 24,
      });
    }

    // Interaction marker
    this.load.image('interact_bubble', '/assets/ui/interact_bubble.png');
  }

  create(): void {
    this.scene.start('LocationScene', {
      bridge: this.initData.bridge,
      locationId: this.initData.initialLocation,
      spawnId: 'default',
      appearance: this.initData.initialAppearance,
    });
  }
}
