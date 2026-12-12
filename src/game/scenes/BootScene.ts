import * as Phaser from 'phaser';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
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
    const barFill = this.add.rectangle(width / 2 - 128, height / 2 + 16, 4, 8, 0xee8fa3).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, Math.round(256 * p));
    });
    this.load.once('complete', () => {
      label.destroy();
      barBg.destroy();
      barFill.destroy();
    });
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
