import eventsData from '@/data/events.json';
import { evaluateAllConditions } from '@/game/systems/conditions';
import type { GameEventDefinition, GameSave, LocationId, NpcId } from '@/types/game';

const ALL_EVENTS = eventsData.events as unknown as GameEventDefinition[];

export interface EventTriggerContext {
  location?: LocationId;
  activityId?: string;
  npc?: NpcId;
}

export function getAllEvents(): GameEventDefinition[] {
  return ALL_EVENTS;
}

export function findTriggeredEvents(
  state: GameSave,
  trigger: GameEventDefinition['trigger'],
  ctx: EventTriggerContext = {},
): GameEventDefinition[] {
  const matched = ALL_EVENTS.filter((ev) => {
    if (ev.trigger !== trigger) return false;
    if (ev.once && state.completedEvents.includes(ev.id)) return false;
    if (ev.location && ev.location !== ctx.location) return false;
    if (ev.activityId && ev.activityId !== ctx.activityId) return false;
    if (ev.npc && ev.npc !== ctx.npc) return false;
    return evaluateAllConditions(state, ev.conditions);
  });

  matched.sort((a, b) => b.priority - a.priority);
  return matched;
}
