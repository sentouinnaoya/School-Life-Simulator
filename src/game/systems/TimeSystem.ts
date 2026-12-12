import { TIMETABLE, WALK_MS_PER_GAME_MINUTE } from '@/constants/game';
import type { GameTime, PeriodId } from '@/types/game';

export function toTotalMinutes(time: Pick<GameTime, 'hour' | 'minute'>): number {
  return time.hour * 60 + time.minute;
}

export function formatTime(time: Pick<GameTime, 'hour' | 'minute'>): string {
  return `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
}

export function getPeriodForMinutes(totalMinutes: number): PeriodId {
  for (const w of TIMETABLE) {
    if (totalMinutes >= w.startMinute && totalMinutes < w.endMinute) {
      return w.id;
    }
  }
  return totalMinutes < TIMETABLE[0]!.startMinute ? 'arrival' : 'sleep';
}

export function getPeriodLabel(period: PeriodId): string {
  return TIMETABLE.find((w) => w.id === period)?.label ?? period;
}

export function advanceTime(time: GameTime, deltaMinutes: number): GameTime {
  const clampedDelta = Math.max(0, Math.round(deltaMinutes));
  const rawTotal = Math.min(23 * 60 + 55, toTotalMinutes(time) + clampedDelta);
  const hour = Math.floor(rawTotal / 60);
  const minute = rawTotal % 60;
  return {
    day: time.day,
    hour,
    minute,
    period: getPeriodForMinutes(rawTotal),
  };
}

export function crossesTimeThreshold(
  before: GameTime,
  after: GameTime,
  hhmm: string,
): boolean {
  if (before.day !== after.day) return false;
  const [hStr, mStr] = hhmm.split(':');
  const threshold = Number(hStr) * 60 + Number(mStr);
  return toTotalMinutes(before) < threshold && toTotalMinutes(after) >= threshold;
}

export function startNextDay(time: GameTime): GameTime {
  return {
    day: time.day + 1,
    hour: 7,
    minute: 0,
    period: 'arrival',
  };
}

export function accumulateWalkTime(
  remainderMs: number,
  deltaMs: number,
): { minutesToAdvance: number; nextRemainderMs: number } {
  const total = remainderMs + Math.max(0, deltaMs);
  const minutesToAdvance = Math.floor(total / WALK_MS_PER_GAME_MINUTE);
  const nextRemainderMs = total % WALK_MS_PER_GAME_MINUTE;
  return { minutesToAdvance, nextRemainderMs };
}
