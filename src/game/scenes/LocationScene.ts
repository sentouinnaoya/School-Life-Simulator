import * as Phaser from 'phaser';
import charactersData from '@/data/characters.json';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { NPCEntity } from '@/game/entities/NPC';
import { PlayerEntity } from '@/game/entities/Player';
import { findGridPath } from '@/game/utils/pathfinding';
import { getPlayerSpriteKey } from '@/game/utils/spriteKeys';
import type {
  AnyNpcId,
  Direction,
  InteractionPrompt,
  LocationId,
  NpcId,
  NpcPlacement,
  PlayerAppearance,
  Position,
} from '@/types/game';

export interface LocationSceneData {
  bridge: GameEventBridge;
  locationId: LocationId;
  spawnId: string;
  appearance: PlayerAppearance;
  npcPlacements?: NpcPlacement[];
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

interface SpotInfo {
  x: number;
  y: number;
  facing: Direction;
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

const MAIN_NPC_NAMES = new Map<string, string>(
  charactersData.main.map((c) => [c.id, c.name]),
);

export class LocationScene extends Phaser.Scene {
  private bridge!: GameEventBridge;
  private locationId: LocationId = 'entrance';
  private spawnId = 'default';
  private appearance!: PlayerAppearance;
  private latestPlacements: NpcPlacement[] = [];

  private map!: Phaser.Tilemaps.Tilemap;
  private blockedGrid: boolean[][] = [];
  private spots = new Map<string, SpotInfo>();

  private player!: PlayerEntity;
  private npcs = new Map<AnyNpcId, NPCEntity>();
  private doors: DoorRecord[] = [];
  private interactables: WorldInteractable[] = [];
  private activePrompt: InteractionPrompt | null = null;
  private talkingNpcId: AnyNpcId | null = null;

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
    if (data.npcPlacements) {
      this.latestPlacements = data.npcPlacements;
    }
    this.doors = [];
    this.interactables = [];
    this.npcs.clear();
    this.spots.clear();
    this.activePrompt = null;
    this.talkingNpcId = null;
    this.transitioning = false;
    this.doorCooldownMs = 450;
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#2B3652');

    this.map = this.make.tilemap({ key: `map_${this.locationId}` });
    const tileset = this.map.addTilesetImage('school', 'school_tiles', 16, 16, 0, 0);
    if (!tileset) {
      throw new Error(`Failed to attach tileset for map_${this.locationId}`);
    }

    const groundLayer = this.map.createLayer('ground', tileset, 0, 0);
    const wallsLayer = this.map.createLayer('walls', tileset, 0, 0);
    const decorLayer = this.map.createLayer('decor', tileset, 0, 0);
    const aboveLayer = this.map.createLayer('above', tileset, 0, 0);

    groundLayer?.setDepth(0);
    wallsLayer?.setDepth(1);
    decorLayer?.setDepth(2);
    aboveLayer?.setDepth(20);

    wallsLayer?.setCollisionByProperty({ collides: true });
    decorLayer?.setCollisionByProperty({ collides: true });

    // Build pathfinding collision grid
    this.blockedGrid = [];
    for (let y = 0; y < this.map.height; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < this.map.width; x++) {
        const wTile = wallsLayer?.getTileAt(x, y);
        const dTile = decorLayer?.getTileAt(x, y);
        const collides =
          Boolean(wTile?.properties?.collides) || Boolean(dTile?.properties?.collides);
        row.push(collides);
      }
      this.blockedGrid.push(row);
    }

    this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    // Load NPC spots
    const spotLayer = this.map.getObjectLayer('npcSpots');
    if (spotLayer) {
      for (const s of spotLayer.objects) {
        if (s.x !== undefined && s.y !== undefined) {
          this.spots.set(s.name, {
            x: s.x,
            y: s.y,
            facing: ((readProp(s, 'facing') as Direction) || 'down'),
          });
        }
      }
    }

    // Spawn player
    const spawnsLayer = this.map.getObjectLayer('spawns');
    const spawnObj =
      spawnsLayer?.objects.find((o) => o.name === this.spawnId) ??
      spawnsLayer?.objects.find((o) => o.name === 'default') ??
      spawnsLayer?.objects[0];
    const spawnX = spawnObj?.x ?? 120;
    const spawnY = spawnObj?.y ?? 120;
    const spawnFacing = ((spawnObj && readProp(spawnObj, 'facing')) as Direction) || 'down';

    const playerKey = getPlayerSpriteKey(this.appearance);
    this.player = new PlayerEntity(this, spawnX, spawnY, playerKey, spawnFacing);
    if (wallsLayer) this.physics.add.collider(this.player.sprite, wallsLayer);
    if (decorLayer) this.physics.add.collider(this.player.sprite, decorLayer);

    // Spawn static background NPCs for this location
    for (const bg of charactersData.background) {
      if (bg.location !== this.locationId) continue;
      const spot = this.spots.get(bg.spotId);
      if (!spot) continue;
      this.spawnNpcEntity(
        bg.id as AnyNpcId,
        bg.name,
        bg.spriteKey,
        spot.x,
        spot.y,
        (bg.facing as Direction) || spot.facing,
      );
    }

    // Spawn currently scheduled main NPCs for this location
    if (this.latestPlacements.length > 0) {
      this.syncScheduledNpcs(this.latestPlacements, true);
    }

    // Load doors
    const doorsLayer = this.map.getObjectLayer('doors');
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
    const intLayer = this.map.getObjectLayer('interactables');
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

    // Camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    cam.startFollow(this.player.sprite, true, 0.14, 0.14);
    this.updateCameraZoom(this.map.widthInPixels, this.map.heightInPixels);
    cam.fadeIn(180, 43, 54, 82);

    this.scale.on('resize', this.handleResize, this);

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

    this.unsubs.push(
      this.bridge.on('world:freeze', () => {
        this.frozen = true;
        this.player?.stop();
      }),
      this.bridge.on('world:unfreeze', () => {
        this.frozen = false;
        if (this.talkingNpcId) {
          this.npcs.get(this.talkingNpcId)?.setTalking(false);
          this.talkingNpcId = null;
        }
      }),
      this.bridge.on('world:loadLocation', ({ locationId, spawnId }) => {
        this.transitionTo(locationId, spawnId);
      }),
      this.bridge.on('world:npcSchedule', ({ npcs }) => {
        this.latestPlacements = npcs;
        this.syncScheduledNpcs(npcs, false);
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

    for (const npc of this.npcs.values()) {
      npc.update(delta);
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

  private spawnNpcEntity(
    id: AnyNpcId,
    displayName: string,
    spriteKey: string,
    x: number,
    y: number,
    facing: Direction,
  ): NPCEntity {
    const entity = new NPCEntity(this, {
      id,
      displayName,
      x,
      y,
      textureKey: spriteKey,
      facing,
    });
    this.physics.add.collider(this.player.sprite, entity.sprite);
    this.npcs.set(id, entity);
    return entity;
  }

  private syncScheduledNpcs(placements: NpcPlacement[], instant: boolean): void {
    const exitSpot = this.spots.get('door_exit') ?? { x: 120, y: 120, facing: 'down' as Direction };

    for (const p of placements) {
      const id: NpcId = p.npcId;
      const existing = this.npcs.get(id);
      const shouldBeHere = p.location === this.locationId;
      const targetSpot = this.spots.get(p.spotId);

      if (shouldBeHere && targetSpot) {
        if (!existing) {
          const spawnPos = instant ? targetSpot : exitSpot;
          const entity = this.spawnNpcEntity(
            id,
            MAIN_NPC_NAMES.get(id) ?? id,
            `npc_${id}`,
            spawnPos.x,
            spawnPos.y,
            p.facing,
          );
          if (!instant) {
            const path = this.computeWorldPath(spawnPos, targetSpot);
            entity.walkPath(path, p.facing);
          }
        } else if (!instant) {
          const cur = existing.getPosition();
          if (Phaser.Math.Distance.Between(cur.x, cur.y, targetSpot.x, targetSpot.y) > 8) {
            const path = this.computeWorldPath(cur, targetSpot);
            existing.walkPath(path, p.facing);
          }
        }
      } else if (!shouldBeHere && existing) {
        if (instant) {
          existing.destroy();
          this.npcs.delete(id);
        } else {
          const cur = existing.getPosition();
          const path = this.computeWorldPath(cur, exitSpot);
          existing.walkPath(path, exitSpot.facing, () => {
            existing.destroy();
            this.npcs.delete(id);
          });
        }
      }
    }
  }

  private computeWorldPath(from: Position, to: Position): Position[] {
    const start = { x: Math.floor(from.x / 16), y: Math.floor(from.y / 16) };
    const goal = { x: Math.floor(to.x / 16), y: Math.floor(to.y / 16) };
    const gridPath = findGridPath(this.blockedGrid, start, goal);
    if (gridPath.length === 0) return [to];
    return gridPath.map((pt) => ({ x: pt.x * 16 + 8, y: pt.y * 16 + 8 }));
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
        npcPlacements: this.latestPlacements,
      });
    });
    cam.fadeOut(160, 43, 54, 82);
  }

  private updateNearbyInteractable(): void {
    const pt = this.player.getInteractionPoint();
    let bestPrompt: InteractionPrompt | null = null;
    let bestNpcId: AnyNpcId | null = null;
    let bestDist = Infinity;

    // Prioritize nearby NPCs first
    for (const npc of this.npcs.values()) {
      const pos = npc.getPosition();
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, pos.x, pos.y);
      if (d <= 28 && d < bestDist) {
        bestDist = d;
        bestNpcId = npc.id;
        bestPrompt = {
          id: `npc:${npc.id}`,
          kind: 'npc',
          label: `talk to ${npc.displayName}`,
          targetId: npc.id,
        };
      }
    }

    // Check environmental interactables
    for (const item of this.interactables) {
      const d = Phaser.Math.Distance.Between(pt.x, pt.y, item.x, item.y);
      // Slight bias toward NPCs when equidistant
      const adjusted = bestNpcId ? d + 6 : d;
      if (d <= item.radius && adjusted < bestDist) {
        bestDist = adjusted;
        bestNpcId = null;
        bestPrompt = item.prompt;
      }
    }

    // Show floating "!" speech bubble on closest interactable NPC
    for (const npc of this.npcs.values()) {
      npc.setMarkerVisible(npc.id === bestNpcId);
    }

    this.setPrompt(bestPrompt);
  }

  private setPrompt(next: InteractionPrompt | null): void {
    if (this.activePrompt?.id === next?.id) return;
    this.activePrompt = next;
    this.bridge.emit('interaction:available', next);
  }

  private handleInteractKey(): void {
    if (this.frozen || this.transitioning || !this.activePrompt) return;
    if (this.activePrompt.kind === 'npc' && this.activePrompt.targetId) {
      const npcId = this.activePrompt.targetId as AnyNpcId;
      const npc = this.npcs.get(npcId);
      if (npc) {
        npc.setTalking(true, this.player.getPosition());
        this.talkingNpcId = npcId;
      }
    }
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
    this.updateCameraZoom(this.map.widthInPixels, this.map.heightInPixels);
  }

  private updateCameraZoom(mapW: number, mapH: number): void {
    const vw = this.scale.width || 960;
    const vh = this.scale.height || 600;
    const fit = Math.min(vw / mapW, vh / mapH);
    const zoom = Math.max(2, Math.min(4, Math.ceil(fit)));
    const cam = this.cameras.main;
    cam.setZoom(zoom);
    const padX = Math.max(0, (vw / zoom - mapW) / 2);
    const padY = Math.max(0, (vh / zoom - mapH) / 2);
    cam.setBounds(-padX, -padY, mapW + padX * 2, mapH + padY * 2);
  }

  private cleanup(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.input.keyboard) {
      this.input.keyboard.off('keydown-E', this.handleInteractKey, this);
      this.input.keyboard.off('keydown-ESC', this.handlePauseKey, this);
      this.input.keyboard.off('keydown-I', this.handleInventoryKey, this);
    }
    for (const npc of this.npcs.values()) {
      npc.destroy();
    }
    this.npcs.clear();
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];
  }
}
