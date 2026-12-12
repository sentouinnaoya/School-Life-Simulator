import schedulesData from '@/data/schedules.json';
import type { Direction, GameTime, LocationId, NpcId, NpcPlacement } from '@/types/game';

interface ScheduleSlot {
  from: string;
  to: string;
  location: LocationId | 'home';
  spotId: string;
  facing: Direction;
}

export function parseClockMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  return Number(hStr) * 60 + Number(mStr);
}

export function resolveNpcPlacements(time: GameTime): NpcPlacement[] {
  const npcIds: NpcId[] = ['aiko', 'yuki', 'ren', 'kaito', 'sakura'];
  const currentMinutes = time.hour * 60 + time.minute;

  // Day 7 Sakura Festival special placements
  if (time.day === schedulesData.festivalDay) {
    return npcIds.map((npcId) => {
      const slot = schedulesData.festival[npcId];
      return {
        npcId,
        location: slot.location as LocationId,
        spotId: slot.spotId,
        facing: slot.facing as Direction,
      };
    });
  }

  return npcIds.map((npcId) => {
    // On Festival Prep days (Days 4-6), Aiko organizes prep in Classroom at 15:00-16:00
    if (
      npcId === 'aiko' &&
      schedulesData.festivalPrepDays.includes(time.day) &&
      currentMinutes >= 15 * 60 &&
      currentMinutes < 16 * 60
    ) {
      return {
        npcId,
        location: 'classroom',
        spotId: 'aiko_desk',
        facing: 'down',
      };
    }

    const slots = schedulesData.normal[npcId] as ScheduleSlot[];
    const match =
      slots.find(
        (s) =>
          currentMinutes >= parseClockMinutes(s.from) &&
          currentMinutes < parseClockMinutes(s.to),
      ) ?? slots[slots.length - 1]!;

    return {
      npcId,
      location: match.location,
      spotId: match.spotId,
      facing: match.facing,
    };
  });
}
