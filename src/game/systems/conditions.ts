import { parseClockMinutes } from '@/game/systems/ScheduleSystem';
import { toTotalMinutes } from '@/game/systems/TimeSystem';
import type { CmpOp, Condition, GameSave } from '@/types/game';

function compare(actual: number, op: CmpOp, target: number): boolean {
  switch (op) {
    case 'eq':
      return actual === target;
    case 'neq':
      return actual !== target;
    case 'gt':
      return actual > target;
    case 'gte':
      return actual >= target;
    case 'lt':
      return actual < target;
    case 'lte':
      return actual <= target;
  }
}

export function getCounterValue(state: GameSave, counter: string): number {
  if (counter === 'classesAttended') return state.counters.classesAttended;
  if (counter === 'assignmentsCompleted') return state.counters.assignmentsCompleted;
  if (counter === 'festivalPrepCount') return state.counters.festivalPrepCount;
  if (counter === 'quizScore') return state.counters.quizScore;
  if (counter === 'distinctActivities') {
    return Object.values(state.counters.activitiesByType).filter((v) => v > 0).length;
  }
  return state.counters.activitiesByType[counter] ?? 0;
}

export function evaluateCondition(state: GameSave, cond: Condition): boolean {
  switch (cond.type) {
    case 'day':
      return compare(state.gameTime.day, cond.op, cond.value);
    case 'time': {
      const now = toTotalMinutes(state.gameTime);
      return now >= parseClockMinutes(cond.from) && now < parseClockMinutes(cond.to);
    }
    case 'period':
      return cond.is.includes(state.gameTime.period);
    case 'stat':
      return compare(state.player[cond.stat], cond.op, cond.value);
    case 'friendship': {
      const npc = state.npcs.find((n) => n.id === cond.npc);
      return compare(npc?.friendship ?? 0, cond.op, cond.value);
    }
    case 'flag':
      return Boolean(state.storyFlags[cond.flag]) === cond.is;
    case 'eventCompleted':
      return state.completedEvents.includes(cond.event) === cond.is;
    case 'location':
      return state.currentLocation === cond.is;
    case 'hasItem': {
      const found = state.inventory.find((i) => i.id === cond.item);
      return (found?.quantity ?? 0) >= (cond.qty ?? 1);
    }
    case 'counter':
      return compare(getCounterValue(state, cond.counter), cond.op, cond.value);
    case 'metNpc':
      return state.metNpcs.includes(cond.npc) === cond.is;
    case 'notAttendedCurrentBlock':
      return !state.attendedBlocksToday.includes(state.gameTime.period);
    case 'any':
      return cond.of.some((sub) => evaluateCondition(state, sub));
  }
}

export function evaluateAllConditions(state: GameSave, conditions?: Condition[]): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((c) => evaluateCondition(state, c));
}
