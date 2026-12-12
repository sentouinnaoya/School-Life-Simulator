import * as Phaser from 'phaser';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { LOCATION_LABELS } from '@/constants/game';
import type { LocationId, PlayerAppearance } from '@/types/game';

export interface LocationSceneData {
  bridge: GameEventBridge;
  locationId: LocationId;
  spawnId: string;
  appearance: PlayerAppearance;
}

export class LocationScene extends Phaser.Scene {
  private bridge!: GameEventBridge;
  private locationId: LocationId = 'entrance';
  private unsubs: Array<() => void> = [];

  constructor() {
    super({ key: 'LocationScene' });
  }

  init(data: LocationSceneData): void {
    this.bridge = data.bridge;
    this.locationId = data.locationId;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#C89B62');
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2 - 14, `Sakura Academy — ${LOCATION_LABELS[this.locationId]}`, {
        fontFamily: 'sans-serif',
        fontSize: '22px',
        color: '#2B3652',
        backgroundColor: '#FDF1EE',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 28, 'Phaser 3 world engine initialized (Phase 1)', {
        fontFamily: 'sans-serif',
        fontSize: '14px',
        color: '#FFF6EC',
        backgroundColor: '#2B3652',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5);

    this.input.keyboard?.on('keydown-ESC', () => {
      this.bridge.emit('ui:pause');
    });
    this.input.keyboard?.on('keydown-I', () => {
      this.bridge.emit('ui:inventory');
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);

    this.bridge.emit('world:ready');
  }

  private cleanup(): void {
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];
  }
}
