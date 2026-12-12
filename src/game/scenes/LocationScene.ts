import * as Phaser from 'phaser';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PlayerEntity } from '@/game/entities/Player';
import { getPlayerSpriteKey } from '@/game/utils/spriteKeys';
import type { Direction, InteractionPrompt, LocationId, PlayerAppearance } from '@/types/game';

export interface LocationSceneData {
  bridge: GameEventBridge;
  locationId: LocationId;
  spawnId: string;
  appearance: PlayerAppearance;
}

interface DoorRecord {
  rect: Phaser.Geom.Rectangle;
  targetLocation: LocationId;
  targetSpawn: string;
  label: string;
}

interface WorldInteractable {
  prompt: InteractionPrompt;
  x: number;
  y: number;
  radius: number;
}

function readProp(
  obj: Phaser.Types.Tilemaps.TiledObject,
  name: string,
): string | number | boolean | undefined {
  const props = obj.properties as
    | Array<{ name: string; value: string | number | boolean }>
    | undefined;
  return props?.find((p) => p.name === name)?.value;
}

export class LocationScene extends Phaser.Scene {
  private bridge!: GameEventBridge;
  private locationId: LocationId = 'entrance';
  private spawnId = 'default';
  private appearance!: PlayerAppearance;

  private player!: PlayerEntity;
  private doors: DoorRecord[] = [];
  private interactables: WorldInteractable[] = [];
  private activePrompt: InteractionPrompt | null = null;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;

  private frozen = false;
  private transitioning = false;
  private doorCooldownMs = 0;
  private posReportAccumMs = 0;
  private unsubs: Array<() => void> = [];

  constructor() {
    super({ key: 'LocationScene' });
  }

  init(data: LocationSceneData): void {
    this.bridge = data.bridge;
    this.locationId = data.locationId;
    this.spawnId = data.spawnId;
    this.appearance = data.appearance;
    this.doors = [];
    this.interactables = [];
    this.activePrompt = null;
    this.transitioning = false;
    this.doorCooldownMs = 450;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#2B3652');

    const map = this.make.tilemap({ key: `map_${this.locationId}` });
    const tileset = map.addTilesetImage('school', 'school_tiles', 16, 16, 0, 0);
    if (!tileset) {
      throw new Error(`Failed to attach tileset for map_${this.locationId}`);
    }

    const groundLayer = map.createLayer('ground', tileset, 0, 0);
    const wallsLayer = map.createLayer('walls', tileset, 0, 0);
    const decorLayer = map.createLayer('decor', tileset, 0, 0);
    const aboveLayer = map.createLayer('above', tileset, 0, 0);

    groundLayer?.setDepth(0);
    wallsLayer?.setDepth(1);
    decorLayer?.setDepth(2);
    aboveLayer?.setDepth(20);

    wallsLayer?.setCollisionByProperty({ collides: true });
    decorLayer?.setCollisionByProperty({ collides: true });

    // World bounds
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    // Find spawn point
    const spawnsLayer = map.getObjectLayer('spawns');
    const spawnObj =
      spawnsLayer?.objects.find((o) => o.name === this.spawnId) ??
      spawnsLayer?.objects.find((o) => o.name === 'default') ??
      spawnsLayer?.objects[0];
    const spawnX = (spawnObj?.x ?? 120) + ((spawnObj?.width ?? 0) > 0 ? 0 : 0);
    const spawnY = (spawnObj?.y ?? 120) + ((spawnObj?.height ?? 0) > 0 ? 0 : 0);
    const spawnFacing = ((spawnObj && readProp(spawnObj, 'facing')) as Direction) || 'down';

    // Spawn player
    const playerKey = getPlayerSpriteKey(this.appearance);
    this.player = new PlayerEntity(this, spawnX, spawnY, playerKey, spawnFacing);
    if (wallsLayer) this.physics.add.collider(this.player.sprite, wallsLayer);
    if (decorLayer) this.physics.add.collider(this.player.sprite, decorLayer);

    // Load doors
    const doorsLayer = map.getObjectLayer('doors');
    if (doorsLayer) {
      for (const d of doorsLayer.objects) {
        const targetLocation = readProp(d, 'targetLocation') as LocationId | undefined;
        const targetSpawn = (readProp(d, 'targetSpawn') as string) || 'default';
        const label = (readProp(d, 'label') as string) || 'Enter';
        if (targetLocation && d.x !== undefined && d.y !== undefined) {
          this.doors.push({
            rect: new Phaser.Geom.Rectangle(d.x, d.y, d.width ?? 16, d.height ?? 16),
            targetLocation,
            targetSpawn,
            label,
          });
        }
      }
    }

    // Load interactables
    const intLayer = map.getObjectLayer('interactables');
    if (intLayer) {
      for (const obj of intLayer.objects) {
        if (obj.x === undefined || obj.y === undefined) continue;
        const kind = (readProp(obj, 'kind') as InteractionPrompt['kind']) || 'inspect';
        const label = (readProp(obj, 'label') as string) || obj.name;
        const rawActs = readProp(obj, 'activityIds') as string | undefined;
        const inspectText = readProp(obj, 'inspectText') as string | undefined;
        const w = obj.width ?? 16;
        const h = obj.height ?? 16;
        this.interactables.push({
          prompt: {
            id: obj.name,
            kind,
            label,
            activityIds: rawActs ? rawActs.split(',').filter(Boolean) : undefined,
            inspectText,
          },
          x: obj.x + w / 2,
          y: obj.y + h / 2,
          radius: Math.max(w, h) / 2 + 18,
        });
      }
    }

    // Camera setup with clean integer pixel zoom
    const cam = this.cameras.main;
    cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    cam.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.updateCameraZoom(map.widthInPixels, map.heightInPixels);
    cam.fadeIn(180, 43, 54, 82);

    this.scale.on('resize', this.handleResize, this);

    // Keyboard input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

      this.input.keyboard.on('keydown-E', this.handleInteractKey, this);
      this.input.keyboard.on('keydown-ESC', this.handlePauseKey, this);
      this.input.keyboard.on('keydown-I', this.handleInventoryKey, this);
    }

    // Bridge subscriptions
    this.unsubs.push(
      this.bridge.on('world:freeze', () => {
        this.frozen = true;
        this.player?.stop();
      }),
      this.bridge.on('world:unfreeze', () => {
        this.frozen = false;
      }),
      this.bridge.on('world:loadLocation', ({ locationId, spawnId }) => {
        this.transitionTo(locationId, spawnId);
      }),
      this.bridge.on('world:playerAppearance', ({ appearance }) => {
        this.appearance = appearance;
        const key = getPlayerSpriteKey(appearance);
        if (this.textures.exists(key)) {
          this.player?.setTextureKey(this, key);
        }
      }),
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);

    this.bridge.emit('location:entered', { locationId: this.locationId, spawnId: this.spawnId });
    this.bridge.emit('player:moved', { position: this.player.getPosition() });
    this.bridge.emit('world:ready');
  }

  update(_time: number, delta: number): void {
    if (!this.player) return;

    if (this.doorCooldownMs > 0) {
      this.doorCooldownMs = Math.max(0, this.doorCooldownMs - delta);
    }

    const input = {
      up: Boolean(this.cursors?.up?.isDown || this.keyW?.isDown),
      down: Boolean(this.cursors?.down?.isDown || this.keyS?.isDown),
      left: Boolean(this.cursors?.left?.isDown || this.keyA?.isDown),
      right: Boolean(this.cursors?.right?.isDown || this.keyD?.isDown),
    };

    const res = this.player.update(delta, input, this.frozen || this.transitioning);
    if (res.walkedMsBatch > 0) {
      this.bridge.emit('player:walked', { ms: res.walkedMsBatch });
    }
    if (res.footstep) {
      this.bridge.emit('sfx:play', { id: 'footstep' });
    }

    if (res.moved) {
      this.posReportAccumMs += delta;
      if (this.posReportAccumMs >= 250) {
        this.posReportAccumMs = 0;
        this.bridge.emit('player:moved', { position: this.player.getPosition() });
      }
      this.checkDoorOverlap();
    }

    if (!this.frozen && !this.transitioning) {
      this.updateNearbyInteractable();
    }
  }

  private checkDoorOverlap(): void {
    if (this.transitioning || this.doorCooldownMs > 0) return;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    for (const door of this.doors) {
      if (door.rect.contains(px, py)) {
        this.transitionTo(door.targetLocation, door.targetSpawn);
        return;
      }
    }
  }

  private transitionTo(targetLocation: LocationId, targetSpawn: string): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.player?.stop();
    this.setPrompt(null);
    this.bridge.emit('sfx:play', { id: 'door' });

    const cam = this.cameras.main;
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.restart({
        bridge: this.bridge,
        locationId: targetLocation,
        spawnId: targetSpawn,
        appearance: this.appearance,
      });
    });
    cam.fadeOut(160, 43, 54, 82);
  }

  private updateNearbyInteractable(): void {
    const pt = this.player.getInteractionPoint();
    let best: WorldInteractable | null = null;
    let bestDist = Infinity;

    for (const item of this.interactables) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, item.x, item.y);
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }

    this.setPrompt(best ? best.prompt : null);
  }

  private setPrompt(next: InteractionPrompt | null): void {
    if (this.activePrompt?.id === next?.id) return;
    this.activePrompt = next;
    this.bridge.emit('interaction:available', next);
  }

  private handleInteractKey(): void {
    if (this.frozen || this.transitioning || !this.activePrompt) return;
    this.bridge.emit('sfx:play', { id: 'interact' });
    this.bridge.emit('interaction:trigger', this.activePrompt);
  }

  private handlePauseKey(): void {
    this.bridge.emit('ui:pause');
  }

  private handleInventoryKey(): void {
    if (this.frozen) return;
    this.bridge.emit('ui:inventory');
  }

  private handleResize(): void {
    const map = this.cameras.main.getBounds();
    this.updateCameraZoom(map.width, map.height);
  }

  private updateCameraZoom(mapW: number, mapH: number): void {
    const vw = this.scale.width || 960;
    const vh = this.scale.height || 600;
    const fit = Math.min(vw / mapW, vh / mapH);
    const zoom = Math.max(2, Math.min(4, Math.ceil(fit)));
    this.cameras.main.setZoom(zoom);
  }

  private cleanup(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.input.keyboard) {
      this.input.keyboard.off('keydown-E', this.handleInteractKey, this);
      this.input.keyboard.off('keydown-ESC', this.handlePauseKey, this);
      this.input.keyboard.off('keydown-I', this.handleInventoryKey, this);
    }
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];
  }
}
