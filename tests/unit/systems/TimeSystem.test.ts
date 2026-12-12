import {
  accumulateWalkTime,
  advanceTime,
  crossesTimeThreshold,
  formatTime,
  getPeriodForMinutes,
  startNextDay,
} from '@/game/systems/TimeSystem';

describe('TimeSystem', () => {
  it('advances time and updates school periods accurately', () => {
    const start = { day: 1, hour: 7, minute: 45, period: 'arrival' as const };
    const after = advanceTime(start, 25);
    expect(after).toEqual({ day: 1, hour: 8, minute: 10, period: 'morning_class' });
    expect(formatTime(after)).toBe('08:10');
    expect(crossesTimeThreshold(start, after, '08:00')).toBe(true);
    expect(crossesTimeThreshold(start, after, '12:00')).toBe(false);
  });

  it('accumulates walking milliseconds into controlled game minutes', () => {
    const a = accumulateWalkTime(0, 1000);
    expect(a).toEqual({ minutesToAdvance: 0, nextRemainderMs: 1000 });
    const b = accumulateWalkTime(a.nextRemainderMs, 2500);
    expect(b).toEqual({ minutesToAdvance: 2, nextRemainderMs: 500 });
  });

  it('rolls over cleanly to next day at 07:00', () => {
    expect(startNextDay({ day: 2, hour: 22, minute: 0, period: 'sleep' })).toEqual({
      day: 3,
      hour: 7,
      minute: 0,
      period: 'arrival',
    });
    expect(getPeriodForMinutes(12 * 60 + 15)).toBe('lunch');
    expect(getPeriodForMinutes(15 * 60)).toBe('club_free');
  });
});
