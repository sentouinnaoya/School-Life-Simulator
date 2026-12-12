import * as Phaser from 'phaser';
import type { Direction, Position } from '@/types/game';
import { ensureCharacterAnimations } from '@/game/utils/spriteKeys';

export interface PlayerUpdateResult {
  moved: boolean;
  walkedMsBatch: number;
  footstep: boolean;
}

export class PlayerEntity {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private textureKey: string;
  private facing: Direction = 'down';
  private readonly speed = 82;
  private readonly velocity = new Phaser.Math.Vector2(0, 0);
  private walkAccumMs = 0;
  private footstepAccumMs = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    facing: Direction = 'down',
  ) {
    this.textureKey = textureKey;
    this.facing = facing;
    ensureCharacterAnimations(scene, textureKey);

    this.sprite = scene.physics.add.sprite(x, y, textureKey, 0);
    this.sprite.setOrigin(0.5, 0.8);
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    // Compact feet hitbox so navigating desks and doors feels smooth
    body.setSize(10, 8);
    body.setOffset(3, 15);

    this.playIdle();
  }

  getFacing(): Direction {
    return this.facing;
  }

  setFacing(dir: Direction): void {
    this.facing = dir;
    this.playIdle();
  }

  getPosition(): Position {
    return { x: Math.round(this.sprite.x), y: Math.round(this.sprite.y) };
  }

  getInteractionPoint(): Position {
    const offset = 14;
    const x = this.sprite.x + (this.facing === 'left' ? -offset : this.facing === 'right' ? offset : 0);
    const y = this.sprite.y + (this.facing === 'up' ? -offset : this.facing === 'down' ? offset : 0);
    return { x, y };
  }

  setTextureKey(scene: Phaser.Scene, nextKey: string): void {
    if (nextKey === this.textureKey) return;
    if (!scene.textures.exists(nextKey)) return;
    this.textureKey = nextKey;
    ensureCharacterAnimations(scene, nextKey);
    this.sprite.setTexture(nextKey);
    this.playIdle();
  }

  stop(): void {
    this.sprite.setVelocity(0, 0);
    this.playIdle();
  }

  update(
    deltaMs: number,
    input: { up: boolean; down: boolean; left: boolean; right: boolean },
    frozen: boolean,
  ): PlayerUpdateResult {
    if (frozen) {
      this.stop();
      return { moved: false, walkedMsBatch: 0, footstep: false };
    }

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    if (dx === 0 && dy === 0) {
      this.stop();
      return { moved: false, walkedMsBatch: 0, footstep: false };
    }

    this.velocity.set(dx, dy).normalize().scale(this.speed);
    this.sprite.setVelocity(this.velocity.x, this.velocity.y);

    if (Math.abs(dx) >= Math.abs(dy)) {
      this.facing = dx < 0 ? 'left' : 'right';
    } else {
      this.facing = dy < 0 ? 'up' : 'down';
    }

    this.sprite.anims.play(`${this.textureKey}_walk_${this.facing}`, true);
    this.sprite.setDepth(10 + this.sprite.y * 0.01);

    this.walkAccumMs += deltaMs;
    this.footstepAccumMs += deltaMs;

    let walkedMsBatch = 0;
    if (this.walkAccumMs >= 500) {
      walkedMsBatch = this.walkAccumMs;
      this.walkAccumMs = 0;
    }

    let footstep = false;
    if (this.footstepAccumMs >= 320) {
      footstep = true;
      this.footstepAccumMs = 0;
    }

    return { moved: true, walkedMsBatch, footstep };
  }

  private playIdle(): void {
    this.sprite.anims.play(`${this.textureKey}_idle_${this.facing}`, true);
  }
}
