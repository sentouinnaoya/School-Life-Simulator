import itemsData from '@/data/items.json';
import { changeFriendship } from '@/game/systems/FriendshipSystem';
import { advanceTime } from '@/game/systems/TimeSystem';
import type { Effect, GameSave, ItemType } from '@/types/game';

interface ItemCatalogEntry {
  id: string;
  name: string;
  description: string;
  type: ItemType;
}

const ITEM_CATALOG = new Map<string, ItemCatalogEntry>(
  (itemsData.items as ItemCatalogEntry[]).map((item) => [item.id, item]),
);

function clampStat(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export interface ApplyEffectsResult {
  state: GameSave;
  toasts: Array<{ text: string; tone: 'info' | 'positive' | 'warning' }>;
  startEnding: boolean;
}

export function applyEffects(initialState: GameSave, effects?: Effect[]): ApplyEffectsResult {
  if (!effects || effects.length === 0) {
    return { state: initialState, toasts: [], startEnding: false };
  }

  let state = initialState;
  const toasts: ApplyEffectsResult['toasts'] = [];
  let startEnding = false;

  for (const eff of effects) {
    switch (eff.type) {
      case 'stat': {
        const nextVal = clampStat(state.player[eff.stat] + eff.delta);
        state = {
          ...state,
          player: {
            ...state.player,
            [eff.stat]: nextVal,
          },
        };
        break;
      }
      case 'friendship': {
        const res = changeFriendship(state, eff.npc, eff.delta);
        state = res.state;
        if (eff.delta !== 0) {
          const sign = eff.delta > 0 ? '+' : '';
          toasts.push({
            text: `${res.npcName} friendship ${sign}${eff.delta}`,
            tone: eff.delta > 0 ? 'positive' : 'warning',
          });
        }
        if (res.tierUp) {
          toasts.push({
            text: `${res.npcName} is now your ${res.tierUp.label}!`,
            tone: 'positive',
          });
        }
        break;
      }
      case 'setFlag': {
        state = {
          ...state,
          storyFlags: {
            ...state.storyFlags,
            [eff.flag]: eff.value ?? true,
          },
        };
        break;
      }
      case 'giveItem': {
        const qty = eff.qty ?? 1;
        const catalog = ITEM_CATALOG.get(eff.item);
        const existing = state.inventory.find((i) => i.id === eff.item);
        const inventory = existing
          ? state.inventory.map((i) =>
              i.id === eff.item ? { ...i, quantity: i.quantity + qty } : i,
            )
          : [
              ...state.inventory,
              {
                id: eff.item,
                name: catalog?.name ?? eff.item,
                description: catalog?.description ?? '',
                type: catalog?.type ?? 'quest',
                quantity: qty,
              },
            ];
        state = { ...state, inventory };
        toasts.push({
          text: `Received ${qty}x ${catalog?.name ?? eff.item}`,
          tone: 'positive',
        });
        break;
      }
      case 'takeItem': {
        const qty = eff.qty ?? 1;
        const inventory = state.inventory
          .map((i) => (i.id === eff.item ? { ...i, quantity: i.quantity - qty } : i))
          .filter((i) => i.quantity > 0);
        state = { ...state, inventory };
        break;
      }
      case 'money': {
        state = {
          ...state,
          player: {
            ...state.player,
            money: Math.max(0, state.player.money + eff.delta),
          },
        };
        break;
      }
      case 'advanceTime': {
        state = {
          ...state,
          gameTime: advanceTime(state.gameTime, eff.minutes),
        };
        break;
      }
      case 'counter': {
        const c = state.counters;
        if (eff.counter === 'classesAttended') {
          state = { ...state, counters: { ...c, classesAttended: c.classesAttended + eff.delta } };
        } else if (eff.counter === 'assignmentsCompleted') {
          state = {
            ...state,
            counters: { ...c, assignmentsCompleted: c.assignmentsCompleted + eff.delta },
          };
        } else if (eff.counter === 'festivalPrepCount') {
          state = {
            ...state,
            counters: { ...c, festivalPrepCount: c.festivalPrepCount + eff.delta },
          };
        } else if (eff.counter === 'quizScore') {
          state = { ...state, counters: { ...c, quizScore: c.quizScore + eff.delta } };
        } else {
          state = {
            ...state,
            counters: {
              ...c,
              activitiesByType: {
                ...c.activitiesByType,
                [eff.counter]: (c.activitiesByType[eff.counter] ?? 0) + eff.delta,
              },
            },
          };
        }
        break;
      }
      case 'completeEvent': {
        if (!state.completedEvents.includes(eff.event)) {
          state = {
            ...state,
            completedEvents: [...state.completedEvents, eff.event],
          };
        }
        break;
      }
      case 'toast': {
        toasts.push({ text: eff.message, tone: 'info' });
        break;
      }
      case 'startEnding': {
        startEnding = true;
        break;
      }
    }
  }

  return { state, toasts, startEnding };
}
