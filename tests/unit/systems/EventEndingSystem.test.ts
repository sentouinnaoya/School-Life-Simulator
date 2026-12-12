import { createNewGameState } from '@/constants/game';
import { findTriggeredEvents } from '@/game/systems/EventSystem';
import { computeEnding } from '@/game/systems/EndingSystem';

describe('EventSystem & EndingSystem', () => {
  it('triggers Day 1 arrival event once and suppresses it once completed', () => {
    const state = createNewGameState('Haruki');
    const triggered = findTriggeredEvents(state, 'enterLocation', { location: 'entrance' });
    expect(triggered.map((e) => e.id)).toContain('first_day_school');

    const completed = { ...state, completedEvents: ['first_day_school'] };
    const after = findTriggeredEvents(completed, 'enterLocation', { location: 'entrance' });
    expect(after.map((e) => e.id)).not.toContain('first_day_school');
  });

  it('triggers Day 7 Sakura Festival finale when entering Entrance on Day 7', () => {
    const state = {
      ...createNewGameState('Haruki'),
      gameTime: { day: 7, hour: 7, minute: 0, period: 'arrival' as const },
    };
    const triggered = findTriggeredEvents(state, 'enterLocation', { location: 'entrance' });
    expect(triggered[0]?.id).toBe('sakura_festival_finale');
  });

  it('calculates all 5 endings accurately according to priority rules', () => {
    const base = createNewGameState('Haruki');
    expect(computeEnding(base).endingId).toBe('ordinary_week');

    // Balanced School Life
    const balanced = {
      ...base,
      player: { ...base.player, knowledge: 55 },
      npcs: base.npcs.map((n, i) => (i < 2 ? { ...n, friendship: 45 } : n)),
      counters: {
        ...base.counters,
        activitiesByType: { class: 3, study: 2, lunch: 2, rest: 1 },
      },
    };
    expect(computeEnding(balanced).endingId).toBe('balanced_school_life');

    // Popular Student
    const popular = {
      ...balanced,
      player: { ...balanced.player, reputation: 75 },
      npcs: base.npcs.map((n, i) => (i < 3 ? { ...n, friendship: 50 } : n)),
      counters: { ...balanced.counters, festivalPrepCount: 2 },
    };
    expect(computeEnding(popular).endingId).toBe('popular_student');

    // Academic Excellence
    const academic = {
      ...popular,
      player: { ...popular.player, knowledge: 82 },
      storyFlags: { quiz_taken: true },
      counters: { ...popular.counters, classesAttended: 15, assignmentsCompleted: 2, quizScore: 2 },
    };
    expect(computeEnding(academic).endingId).toBe('academic_excellence');

    // Best Friends (highest priority)
    const bestFriends = {
      ...academic,
      storyFlags: { ...academic.storyFlags, festival_partner_aiko: true },
      completedEvents: ['aiko_ev1', 'aiko_ev2', 'aiko_ev3'],
      npcs: academic.npcs.map((n) => (n.id === 'aiko' ? { ...n, friendship: 85 } : n)),
    };
    expect(computeEnding(bestFriends)).toEqual({
      endingId: 'best_friends',
      partnerId: 'aiko',
    });
  });
});
