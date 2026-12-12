import activitiesData from '@/data/activities.json';
import { calculateStudyKnowledgeGain, hasStudyTextbook } from '@/game/systems/AcademicSystem';
import { evaluateAllConditions } from '@/game/systems/conditions';
import { applyEffects } from '@/game/systems/effects';
import { canAffordEnergy, spendEnergy } from '@/game/systems/EnergySystem';
import { advanceTime } from '@/game/systems/TimeSystem';
import type { ActivityDefinition, Effect, GameSave } from '@/types/game';

const ALL_ACTIVITIES = activitiesData.activities as unknown as ActivityDefinition[];
const ACTIVITY_MAP = new Map<string, ActivityDefinition>(ALL_ACTIVITIES.map((a) => [a.id, a]));

export function getAllActivities(): ActivityDefinition[] {
  return ALL_ACTIVITIES;
}

export function getActivityById(id: string): ActivityDefinition | undefined {
  return ACTIVITY_MAP.get(id);
}

export function checkActivityAvailability(
  state: GameSave,
  activityId: string,
): { ok: true } | { ok: false; reason: string } {
  const act = ACTIVITY_MAP.get(activityId);
  if (!act) return { ok: false, reason: 'Unknown activity' };

  if (act.energyCost > 0 && !canAffordEnergy(state, act.energyCost)) {
    return { ok: false, reason: `Needs ${act.energyCost} Energy (too tired)` };
  }
  if (act.moneyCost && state.player.money < act.moneyCost) {
    return { ok: false, reason: `Needs ¥${act.moneyCost}` };
  }
  if (act.conditions && !evaluateAllConditions(state, act.conditions)) {
    if (act.id === 'attend_class') {
      if (state.attendedBlocksToday.includes(state.gameTime.period)) {
        return { ok: false, reason: 'Already attended this class period' };
      }
      return { ok: false, reason: 'Available during class hours (08:00, 10:30, 13:00)' };
    }
    if (act.id === 'festival_prep') {
      return { ok: false, reason: 'Available Days 4–6 after 15:00' };
    }
    if (act.id === 'do_assignment') {
      return { ok: false, reason: 'Requires a Class Notebook' };
    }
    return { ok: false, reason: 'Requirements not met right now' };
  }
  return { ok: true };
}

export interface PerformActivityResult {
  ok: boolean;
  reason?: string;
  state: GameSave;
  toasts: Array<{ text: string; tone: 'info' | 'positive' | 'warning' }>;
  resultText: string;
}

export function performActivity(state: GameSave, activityId: string): PerformActivityResult {
  const act = ACTIVITY_MAP.get(activityId);
  const avail = checkActivityAvailability(state, activityId);
  if (!act || !avail.ok) {
    return {
      ok: false,
      reason: avail.ok ? 'Unknown activity' : avail.reason,
      state,
      toasts: [],
      resultText: '',
    };
  }

  let next = spendEnergy(state, act.energyCost);
  if (act.moneyCost) {
    next = {
      ...next,
      player: { ...next.player, money: Math.max(0, next.player.money - act.moneyCost) },
    };
  }

  // Apply textbook +50% knowledge bonus for library studying
  const textbookBonus = act.id === 'study_library' && hasStudyTextbook(next);
  const adjustedEffects: Effect[] = act.effects.map((eff) => {
    if (textbookBonus && eff.type === 'stat' && eff.stat === 'knowledge' && eff.delta > 0) {
      return { ...eff, delta: calculateStudyKnowledgeGain(eff.delta, true) };
    }
    return eff;
  });

  const applied = applyEffects(next, adjustedEffects);
  next = applied.state;

  // Track class attendance for current block before advancing clock
  if (act.isClass) {
    next = {
      ...next,
      attendedBlocksToday: [...next.attendedBlocksToday, state.gameTime.period],
    };
  }

  next = {
    ...next,
    gameTime: advanceTime(next.gameTime, act.durationMinutes),
  };

  const toasts = [...applied.toasts];
  if (textbookBonus) {
    toasts.push({ text: 'Textbook bonus: +50% Knowledge!', tone: 'positive' });
  }

  return {
    ok: true,
    state: next,
    toasts,
    resultText: act.resultText,
  };
}
