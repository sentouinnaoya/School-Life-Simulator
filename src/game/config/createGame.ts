import * as Phaser from 'phaser';
import { BootScene } from '@/game/scenes/BootScene';
import { LocationScene } from '@/game/scenes/LocationScene';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import type { LocationId, PlayerAppearance } from '@/types/game';

export interface CreateGameOptions {
  parent: HTMLElement;
  bridge: GameEventBridge;
  initialLocation: LocationId;
  initialAppearance: PlayerAppearance;
}

export function createGame(options: CreateGameOptions): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: options.parent,
    width: options.parent.clientWidth || 960,
    height: options.parent.clientHeight || 600,
    backgroundColor: '#2B3652',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [BootScene, LocationScene],
  });

  game.scene.start('BootScene', {
    bridge: options.bridge,
    initialLocation: options.initialLocation,
    initialAppearance: options.initialAppearance,
  });

  return game;
}
