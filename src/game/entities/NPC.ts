import * as Phaser from 'phaser';
import type { AnyNpcId, Direction, Position } from '@/types/game';
import { ensureCharacterAnimations } from '@/game/utils/spriteKeys';

export type NpcState = 'idle' | 'walking' | 'talking';

export class NPCEntity {
  readonly id: AnyNpcId;
  readonly displayName: string;
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private readonly marker: Phaser.GameObjects.Image;
  private readonly textureKey: string;
  private facing: Direction;
  private state: NpcState = 'idle';
  private waypoints: Position[] = [];
  private finalFacing: Direction;
  private onArriveCallback: (() => void) | null = null;
  private readonly speed = 52;
  private markerTimer = 0;

  constructor(
    scene: Phaser.Scene,
    opts: {
      id: AnyNpcId;
      displayName: string;
      x: number;
      y: number;
      textureKey: string;
      facing: Direction;
    },
  ) {
    this.id = opts.id;
    this.displayName = opts.displayName;
    this.textureKey = opts.textureKey;
    this.facing = opts.facing;
    this.finalFacing = opts.facing;

    ensureCharacterAnimations(scene, opts.textureKey);

    this.sprite = scene.physics.add.sprite(opts.x, opts.y, opts.textureKey, 0);
    this.sprite.setOrigin(0.5, 0.8);
    this.sprite.setImmovable(true);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(10, 8);
    body.setOffset(3, 15);
    this.sprite.setDepth(10 + this.sprite.y * 0.01);

    this.marker = scene.add.image(opts.x, opts.y - 22, 'interact_bubble');
    this.marker.setDepth(25);
    this.marker.setVisible(false);

    this.playIdle();
  }

  getState(): NpcState {
    return this.state;
  }

  getPosition(): Position {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  setMarkerVisible(visible: boolean): void {
    this.marker.setVisible(visible);
  }

  setTalking(talking: boolean, target?: Position): void {
    if (talking) {
      this.state = 'talking';
      this.sprite.setVelocity(0, 0);
      if (target) this.faceToward(target);
      this.playIdle();
    } else {
      this.state = this.waypoints.length > 0 ? 'walking' : 'idle';
      this.playIdle();
    }
  }

  faceToward(target: Position): void {
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.facing = dx < 0 ? 'left' : 'right';
    } else {
      this.facing = dy < 0 ? 'up' : 'down';
    }
    this.playIdle();
  }

  walkPath(points: Position[], finalFacing: Direction, onArrive?: () => void): void {
    this.waypoints = points.slice();
    this.finalFacing = finalFacing;
    this.onArriveCallback = onArrive ?? null;
    if (this.waypoints.length > 0) {
      this.state = 'walking';
    } else {
      this.facing = finalFacing;
      this.state = 'idle';
      this.playIdle();
      this.onArriveCallback?.();
      this.onArriveCallback = null;
    }
  }

  update(deltaMs: number): void {
    if (this.marker.visible) {
      this.markerTimer += deltaMs;
      const bob = Math.sin(this.markerTimer * 0.006) * 2;
      this.marker.setPosition(this.sprite.x, this.sprite.y - 23 + bob);
    }

    if (this.state !== 'walking' || this.waypoints.length === 0) {
      this.sprite.setVelocity(0, 0);
      return;
    }

    const next = this.waypoints[0]!;
    const dx = next.x - this.sprite.x;
    const dy = next.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= 2.5) {
      this.sprite.setPosition(next.x, next.y);
      this.waypoints.shift();
      if (this.waypoints.length === 0) {
        this.sprite.setVelocity(0, 0);
        this.state = 'idle';
        this.facing = this.finalFacing;
        this.playIdle();
        const cb = this.onArriveCallback;
        this.onArriveCallback = null;
        cb?.();
      }
      return;
    }

    const vx = (dx / dist) * this.speed;
    const vy = (dy / dist) * this.speed;
    this.sprite.setVelocity(vx, vy);

    if (Math.abs(dx) >= Math.abs(dy)) {
      this.facing = dx < 0 ? 'left' : 'right';
    } else {
      this.facing = dy < 0 ? 'up' : 'down';
    }
    this.sprite.anims.play(`${this.textureKey}_walk_${this.facing}`, true);
    this.sprite.setDepth(10 + this.sprite.y * 0.01);
  }

  destroy(): void {
    this.marker.destroy();
    this.sprite.destroy();
  }

  private playIdle(): void {
    this.sprite.anims.play(`${this.textureKey}_idle_${this.facing}`, true);
  }
}
