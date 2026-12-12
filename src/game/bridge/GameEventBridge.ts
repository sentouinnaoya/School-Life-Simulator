import type {
  InteractionPrompt,
  LocationId,
  NpcPlacement,
  PlayerAppearance,
  Position,
  SfxId,
} from '@/types/game';

export interface BridgeEvents {
  'world:ready': void;
  'interaction:available': InteractionPrompt | null;
  'interaction:trigger': InteractionPrompt;
  'location:entered': { locationId: LocationId; spawnId: string };
  'player:moved': { position: Position };
  'player:walked': { ms: number };
  'world:freeze': void;
  'world:unfreeze': void;
  'world:loadLocation': { locationId: LocationId; spawnId: string };
  'world:npcSchedule': { npcs: NpcPlacement[] };
  'world:playerAppearance': { appearance: PlayerAppearance };
  'ui:pause': void;
  'ui:inventory': void;
  'sfx:play': { id: SfxId };
}

type Listener<T> = (payload: T) => void;

export class GameEventBridge {
  private listeners = new Map<keyof BridgeEvents, Set<Listener<unknown>>>();

  on<K extends keyof BridgeEvents>(event: K, listener: Listener<BridgeEvents[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<unknown>);
    return () => {
      set?.delete(listener as Listener<unknown>);
    };
  }

  emit<K extends keyof BridgeEvents>(
    event: K,
    ...args: BridgeEvents[K] extends void ? [] : [BridgeEvents[K]]
  ): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0];
    for (const listener of Array.from(set)) {
      listener(payload);
    }
  }

  listenerCount<K extends keyof BridgeEvents>(event?: K): number {
    if (event) {
      return this.listeners.get(event)?.size ?? 0;
    }
    let total = 0;
    for (const set of this.listeners.values()) {
      total += set.size;
    }
    return total;
  }

  clear(): void {
    this.listeners.clear();
  }
}
