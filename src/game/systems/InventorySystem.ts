import itemsData from '@/data/items.json';
import { restoreEnergy } from '@/game/systems/EnergySystem';
import type { GameSave, ItemType } from '@/types/game';

export interface ItemCatalogItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  price: number;
  energyRestore?: number;
  happinessRestore?: number;
  friendshipBoost?: number;
  icon: string;
}

const ITEMS = itemsData.items as unknown as ItemCatalogItem[];
const ITEM_MAP = new Map<string, ItemCatalogItem>(ITEMS.map((i) => [i.id, i]));

export function getItemCatalog(): ItemCatalogItem[] {
  return ITEMS;
}

export function getItemDef(id: string): ItemCatalogItem | undefined {
  return ITEM_MAP.get(id);
}

export function addItemToInventory(state: GameSave, itemId: string, qty = 1): GameSave {
  const def = ITEM_MAP.get(itemId);
  if (!def || qty <= 0) return state;
  const existing = state.inventory.find((i) => i.id === itemId);
  const inventory = existing
    ? state.inventory.map((i) =>
        i.id === itemId ? { ...i, quantity: i.quantity + qty } : i,
      )
    : [
        ...state.inventory,
        {
          id: def.id,
          name: def.name,
          description: def.description,
          type: def.type,
          quantity: qty,
        },
      ];
  return { ...state, inventory };
}

export function removeItemFromInventory(state: GameSave, itemId: string, qty = 1): GameSave {
  const inventory = state.inventory
    .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - qty } : i))
    .filter((i) => i.quantity > 0);
  return { ...state, inventory };
}

export function buyItemFromShop(
  state: GameSave,
  itemId: string,
): { ok: boolean; reason?: string; state: GameSave; message?: string } {
  const def = ITEM_MAP.get(itemId);
  if (!def) return { ok: false, reason: 'Item not found', state };
  if (state.player.money < def.price) {
    return { ok: false, reason: `Not enough money (needs ¥${def.price})`, state };
  }
  const paid: GameSave = {
    ...state,
    player: { ...state.player, money: state.player.money - def.price },
  };
  return {
    ok: true,
    state: addItemToInventory(paid, itemId, 1),
    message: `Bought ${def.name} for ¥${def.price}!`,
  };
}

export function consumeInventoryItem(
  state: GameSave,
  itemId: string,
): { ok: boolean; reason?: string; state: GameSave; message?: string } {
  const owned = state.inventory.find((i) => i.id === itemId && i.quantity > 0);
  const def = ITEM_MAP.get(itemId);
  if (!owned || !def) {
    return { ok: false, reason: 'Item not in inventory', state };
  }

  if (def.type === 'food') {
    let next = removeItemFromInventory(state, itemId, 1);
    if (def.energyRestore) {
      next = restoreEnergy(next, def.energyRestore);
    }
    if (def.happinessRestore) {
      next = {
        ...next,
        player: {
          ...next.player,
          happiness: Math.min(100, next.player.happiness + def.happinessRestore),
        },
      };
    }
    return {
      ok: true,
      state: next,
      message: `Enjoyed ${def.name}! (+${def.energyRestore ?? 0} Energy)`,
    };
  }

  if (def.type === 'gift') {
    return {
      ok: false,
      reason: 'Talk to a classmate or teacher and click "Give Sakura Cookies" to present this gift!',
      state,
    };
  }

  return {
    ok: false,
    reason: `${def.name} works automatically when studying or completing assignments.`,
    state,
  };
}
