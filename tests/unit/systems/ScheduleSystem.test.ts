import { resolveNpcPlacements } from '@/game/systems/ScheduleSystem';
import type { GameTime } from '@/types/game';

describe('ScheduleSystem', () => {
  it('places all 4 students at Entrance during arrival and Ms. Sakura in Classroom', () => {
    const time: GameTime = { day: 1, hour: 7, minute: 30, period: 'arrival' };
    const placements = resolveNpcPlacements(time);
    const byId = Object.fromEntries(placements.map((p) => [p.npcId, p]));

    expect(byId.aiko?.location).toBe('entrance');
    expect(byId.yuki?.location).toBe('entrance');
    expect(byId.ren?.location).toBe('entrance');
    expect(byId.kaito?.location).toBe('entrance');
    expect(byId.sakura?.location).toBe('classroom');
  });

  it('moves Ren to Library at 10:00 and Kaito to Entrance sports track at 15:00', () => {
    const tenAm = Object.fromEntries(
      resolveNpcPlacements({ day: 2, hour: 10, minute: 15, period: 'break' }).map((p) => [p.npcId, p]),
    );
    expect(tenAm.ren?.location).toBe('library');
    expect(tenAm.yuki?.location).toBe('hallway');

    const threePm = Object.fromEntries(
      resolveNpcPlacements({ day: 2, hour: 15, minute: 10, period: 'club_free' }).map((p) => [p.npcId, p]),
    );
    expect(threePm.kaito?.location).toBe('entrance');
    expect(threePm.kaito?.spotId).toBe('sports_kaito');
    expect(threePm.yuki?.location).toBe('rooftop');
    expect(threePm.aiko?.location).toBe('library');
  });

  it('places Aiko in Classroom at 15:00 on Festival Prep days (Days 4-6)', () => {
    const prepDay = Object.fromEntries(
      resolveNpcPlacements({ day: 4, hour: 15, minute: 0, period: 'club_free' }).map((p) => [p.npcId, p]),
    );
    expect(prepDay.aiko?.location).toBe('classroom');
  });
});
